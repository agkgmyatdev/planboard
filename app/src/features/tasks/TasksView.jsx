import { useCallback, useMemo, useState } from "react";

import {
	ListChecksIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@phosphor-icons/react";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import { useProjects } from "../projects/projects-queries";
import { useTasks } from "./tasks-queries";

import { TASK_FILTER_DEFAULTS } from "./task-config";

import { filterTasks, groupTasksByProject } from "./task-utils";

import { useTaskDay } from "./use-task-day";

import TaskGroupList from "./TaskGroupList";
import TaskFilters from "./TaskFilters";
import TaskFormDialog from "./TaskFormDialog";
import DeleteTaskDialog from "./DeleteTaskDialog";

// Keep the fallback array reference stable between renders.
const EMPTY_ITEMS = Object.freeze([]);

export default function TasksView() {
	// Load tasks and projects through TanStack Query.
	const tasksQuery = useTasks();
	const projectsQuery = useProjects();

	// Preserve stable query data references.
	const tasks = tasksQuery.data ?? EMPTY_ITEMS;
	const projects = projectsQuery.data ?? EMPTY_ITEMS;

	// Manage the active task filters.
	const [filters, setFilters] = useState({
		...TASK_FILTER_DEFAULTS,
	});

	// Manage create and edit dialog state.
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState(null);

	// Track the task selected for deletion.
	const [deleting, setDeleting] = useState(null);

	// Synchronize the current local calendar day.
	const now = useTaskDay();

	// Recalculate filtered tasks only when their inputs change.
	const filteredTasks = useMemo(
		() => filterTasks(tasks, filters, now),
		[tasks, filters, now],
	);

	// Rebuild project groups only when resource data changes.
	const groups = useMemo(
		() => groupTasksByProject(tasks, projects),
		[tasks, projects],
	);

	// Open the task form in create mode.
	function openCreate() {
		setEditing(null);
		setFormOpen(true);
	}

	// Preserve the edit callback between renders.
	const openEdit = useCallback((task) => {
		setEditing(task);
		setFormOpen(true);
	}, []);

	// Synchronize the controlled form dialog state.
	function handleFormOpenChange(nextOpen) {
		setFormOpen(nextOpen);

		if (!nextOpen) {
			setEditing(null);
		}
	}

	// Restore the default filter values.
	function resetFilters() {
		setFilters({
			...TASK_FILTER_DEFAULTS,
		});
	}

	// Render content according to the current query state.
	function renderContent() {
		// Display project group loading skeletons.
		if (tasksQuery.isPending) {
			return (
				<div
					role="status"
					className="flex flex-col gap-4">
					<span className="sr-only">Loading tasks...</span>

					{Array.from({ length: 2 }, (_, index) => (
						<div
							key={index}
							className="overflow-hidden rounded-xl border bg-card">
							{/* Project header placeholder */}
							<div className="space-y-4 p-4">
								<div className="flex items-center gap-3">
									<Skeleton className="size-11 rounded-lg" />

									<div className="flex-1 space-y-2">
										<Skeleton className="h-4 w-32" />
										<Skeleton className="h-3 w-20" />
									</div>
								</div>

								<Skeleton className="h-2 w-full rounded-full" />
							</div>

							{/* Task row placeholders */}
							{Array.from({ length: 3 }, (_, rowIndex) => (
								<div
									key={rowIndex}
									className="flex items-center gap-4 border-t p-4">
									<Skeleton className="size-5 rounded-sm" />

									<div className="flex-1 space-y-2">
										<Skeleton className="h-4 w-2/3" />
										<Skeleton className="h-3 w-1/3" />
									</div>

									<Skeleton className="h-6 w-20 rounded-full" />
								</div>
							))}
						</div>
					))}
				</div>
			);
		}

		// Display an error when no task data is available.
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

		// Display an empty workspace.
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

		// Display an empty filtered result.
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

		// Render the project-based task list.
		return (
			<TaskGroupList
				groups={groups}
				filteredTasks={filteredTasks}
				sortBy={filters.sortBy}
				now={now}
				onEdit={openEdit}
				onDelete={setDeleting}
			/>
		);
	}

	return (
		<section className="flex min-w-0 flex-col gap-6">
			{/* Page heading and primary task action */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold tracking-tight">
						Tasks
					</h1>

					<p className="text-sm text-muted-foreground">
						Organize your work by project.
					</p>
				</div>

				<Button
					onClick={openCreate}
					className="min-h-11 w-full sm:w-auto">
					<PlusIcon aria-hidden="true" />
					New task
				</Button>
			</div>

			{/* Controlled search and filter panel */}
			<div className="rounded-xl border bg-card p-4">
				<TaskFilters
					filters={filters}
					onChange={setFilters}
					projects={projects}
				/>
			</div>

			{/* Display project loading status independently */}
			{projectsQuery.isPending && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Loading projects...
				</p>
			)}

			{/* Allow project information to be retried */}
			{projectsQuery.isError && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						Project information could not be loaded.
					</p>

					<Button
						variant="outline"
						size="sm"
						disabled={projectsQuery.isFetching}
						onClick={() => projectsQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Preserve cached tasks when background refresh fails */}
			{tasksQuery.isError && tasksQuery.data && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						Showing cached tasks. Refresh failed.
					</p>

					<Button
						variant="outline"
						size="sm"
						disabled={tasksQuery.isFetching}
						onClick={() => tasksQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Display the current number of matching tasks */}
			{tasksQuery.data && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Showing {filteredTasks.length} of {tasks.length} tasks
				</p>
			)}

			{/* Render loading, error, empty, or grouped tasks */}
			{renderContent()}

			{/* Shared dialog for creating and editing tasks */}
			<TaskFormDialog
				open={formOpen}
				task={editing}
				onOpenChange={handleFormOpenChange}
			/>

			{/* Confirm task deletion */}
			<DeleteTaskDialog
				task={deleting}
				onClose={() => setDeleting(null)}
			/>
		</section>
	);
}
