import { useState } from "react";

import { useProjects } from "../projects/projects-queries";
import { useTasks } from "./tasks-queries";

import { TASK_FILTER_DEFAULTS } from "./task-constants";
import { filterTasks } from "./task-utils";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import {
    ListChecksIcon,
    MagnifyingGlassIcon,
    PlusIcon,
} from "@phosphor-icons/react";

import TaskCard from "./TaskCard";

export default function TasksView() {
	// Load tasks and projects through TanStack Query
	const tasksQuery = useTasks();
	const projectsQuery = useProjects();

	// Provide safe defaults before queries finish
	const tasks = tasksQuery.data ?? [];
	const projects = projectsQuery.data ?? [];

	// Manage the active task filters
	const [filters, setFilters] = useState({
		...TASK_FILTER_DEFAULTS,
	});

	// Manage create and edit dialog state
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState(null);

	// Track the task selected for deletion
	const [deleting, setDeleting] = useState(null);

	// Derive visible tasks from the current filters
	const filteredTasks = filterTasks(tasks, filters);

	// Index projects by ID for efficient lookups
	const projectById = new Map(
		projects.map((project) => [project.id, project]),
	);

	// Open the task form in create mode
	function openCreate() {
		setEditing(null);
		setFormOpen(true);
	}

	// Open the task form in edit mode
	function openEdit(task) {
		setEditing(task);
		setFormOpen(true);
	}

	// Synchronize the controlled form dialog state
	function handleFormOpenChange(nextOpen) {
		setFormOpen(nextOpen);

		if (!nextOpen) {
			setEditing(null);
		}
	}

	// Restore the default filter values
	function resetFilters() {
		setFilters({ ...TASK_FILTER_DEFAULTS });
	}

	// Render content according to the current query state
	function renderContent() {
		// Display table-like loading skeletons
		if (tasksQuery.isPending) {
			return (
				<div
					role="status"
					className="overflow-hidden rounded-xl border bg-card">
					<span className="sr-only">Loading tasks...</span>
					<div className="border-b bg-muted/40 p-3">
						<Skeleton className="h-4 w-32" />
					</div>
					{Array.from({ length: 6 }, (_, index) => (
						<div
							key={index}
							className="flex items-center gap-4 border-b p-4 last:border-b-0">
							<Skeleton className="size-5 rounded-sm" />

							<div className="flex-1 space-y-2">
								<Skeleton className="h-4 w-2/3" />
								<Skeleton className="h-3 w-1/3" />
							</div>

							<Skeleton className="h-6 w-20 rounded-full" />

							<Skeleton className="hidden h-4 w-24 md:block" />
						</div>
					))}
				</div>
			);
		}

		// Display an error when no task data is available
		if (tasksQuery.isError && !tasksQuery.data) {
			return (
				<div
					role="alert"
					className="flex flex-col items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-6">
					<h2 className="font-semibold">Could not load tasks</h2>

					<p className="text-sm text-muted-foreground">
						Something went wrong. Please try again.
					</p>

					<Button
						variant="outline"
						disabled={tasksQuery.isFetching}
						onClick={() => tasksQuery.refetch()}>
						Try again
					</Button>
				</div>
			);
		}

		// Display an empty workspace
		if (tasks.length === 0) {
			return (
				<div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
					<div className="rounded-xl bg-muted p-3">
						<ListChecksIcon
							className="size-8 text-muted-foreground"
							aria-hidden="true"
						/>
					</div>

					<h2 className="font-semibold">No tasks yet</h2>

					<p className="max-w-xs text-sm text-muted-foreground">
						Create your first task to start organizing your work.
					</p>

					<Button
						onClick={openCreate}
						className="min-h-11">
						<PlusIcon aria-hidden="true" />
						New task
					</Button>
				</div>
			);
		}

		// Display an empty filtered result
		if (filteredTasks.length === 0) {
			return (
				<div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
					<MagnifyingGlassIcon
						className="size-9 text-muted-foreground"
						aria-hidden="true"
					/>

					<h2 className="font-semibold">No matching tasks</h2>

					<p className="max-w-xs text-sm text-muted-foreground">
						Try a different search or change your filters.
					</p>

					<Button
						variant="outline"
						onClick={resetFilters}
						className="min-h-11">
						Reset filters
					</Button>
				</div>
			);
		}

		// Render the filtered task collection
		return (
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{filteredTasks.map((task) => (
					<TaskCard
						key={task.id}
						task={task}
						project={projectById.get(task.projectId)}
						onEdit={openEdit}
						onDelete={setDeleting}
					/>
				))}
			</div>
		);
	}

	return
}
