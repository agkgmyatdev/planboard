import { useCallback, useMemo, useState } from "react";

import {
	ListChecksIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@phosphor-icons/react";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import ResourceStatus from "@/components/ResourceStatus";

import {
	getResourceListStatus,
	getResourceDependencyStatus,
} from "@/lib/resource-status";

import {
	ResourceEmptyState,
	ResourceErrorState,
	ResourceRetryNotice,
} from "@/components/ResourceStates";

import { useProjects } from "../projects/projects-queries";
import { useTasks } from "./tasks-queries";

import { TASK_FILTER_DEFAULTS } from "./task-config";

import { filterTasks, groupTasksByProject } from "./task-utils";

import { useDialogFocus } from "@/lib/use-dialog-focus";

import { useTaskDay } from "./use-task-day";

import TasksHeader from "./TasksHeader";
import TasksOverview from "./TasksOverview";
import TaskGroupList from "./TaskGroupList";
import TaskFilters from "./TaskFilters";
import TaskFormDialog from "./TaskFormDialog";
import DeleteTaskDialog from "./DeleteTaskDialog";

// Keep the fallback array reference stable between renders.
const EMPTY_ITEMS = Object.freeze([]);

// Display and manage the authenticated user's tasks.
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

	// Preserve dialog openers and provide a stable fallback.
	const { fallbackRef, rememberOpener, restoreFocus } = useDialogFocus();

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

	// Derive resource announcements from the query states.
	const listStatus = getResourceListStatus(
		tasksQuery,
		"tasks",
		filteredTasks.length,
	);

	const dependencyStatus = getResourceDependencyStatus(
		projectsQuery,
		"projects",
	);

	// Open the task form in create mode.
	function openCreate(event) {
		rememberOpener(event.currentTarget);

		setEditing(null);

		setFormOpen(true);
	}

	// Preserve the edit callback between renders.
	const openEdit = useCallback(
		(task, opener) => {
			rememberOpener(opener);

			setEditing(task);

			setFormOpen(true);
		},
		[rememberOpener],
	);

	// Preserve the deletion callback between renders.
	const openDelete = useCallback(
		(task, opener) => {
			rememberOpener(opener);

			setDeleting(task);
		},
		[rememberOpener],
	);

	// Synchronize the controlled form dialog state.
	function handleFormOpenChange(nextOpen) {
		setFormOpen(nextOpen);

		if (!nextOpen) {
			setEditing(null);
		}
	}

	// Restore the default task filter values.
	function resetFilters() {
		setFilters({
			...TASK_FILTER_DEFAULTS,
		});
	}

	// Render content according to the current query state.
	function renderContent() {
		// Display compact project group loading skeletons.
		if (tasksQuery.isPending) {
			return (
				<div
					aria-hidden="true"
					className="flex min-w-0 flex-col gap-3">
					{Array.from({ length: 2 }, (_, index) => (
						<div
							key={index}
							className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
							{/* Project group header placeholder. */}
							<div className="min-w-0 space-y-3 p-3">
								<div className="flex min-w-0 items-center gap-2.5">
									<Skeleton className="size-9 shrink-0 rounded-md" />

									<div className="min-w-0 flex-1 space-y-2">
										<Skeleton className="h-4 w-32 max-w-full" />

										<Skeleton className="h-3 w-20 max-w-full" />
									</div>

									<Skeleton className="size-4 shrink-0 rounded-sm" />
								</div>

								{/* Project progress placeholder. */}
								<div className="flex min-w-0 items-center justify-between gap-2">
									<Skeleton className="h-3 w-36 max-w-full" />

									<Skeleton className="h-3 w-10 shrink-0" />
								</div>

								<Skeleton className="h-1.5 w-full rounded-full" />
							</div>

							{/* Compact task row placeholders. */}
							{Array.from({ length: 3 }, (_, rowIndex) => (
								<div
									key={rowIndex}
									className="flex min-w-0 items-center gap-3 border-t border-border p-3">
									<Skeleton className="size-5 shrink-0 rounded-sm" />

									<div className="min-w-0 flex-1 space-y-2">
										<Skeleton className="h-4 w-2/3" />

										<Skeleton className="h-3 w-1/3" />
									</div>

									<Skeleton className="h-5 w-16 shrink-0 rounded-md" />

									<Skeleton className="size-8 shrink-0 rounded-md" />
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
				<ResourceErrorState
					title="Could not load tasks"
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
			);
		}

		// Display an empty task collection.
		if (tasks.length === 0) {
			return (
				<ResourceEmptyState
					icon={ListChecksIcon}
					title="No tasks yet"
					description="Create your first task to start organizing your work.">
					<Button
						type="button"
						aria-haspopup="dialog"
						onClick={openCreate}
						className="min-h-11 rounded-lg">
						<PlusIcon aria-hidden="true" />
						New task
					</Button>
				</ResourceEmptyState>
			);
		}

		// Display an empty filtered result.
		if (filteredTasks.length === 0) {
			return (
				<ResourceEmptyState
					icon={MagnifyingGlassIcon}
					title="No matching tasks"
					description="Try a different search or change your filters."
					filtered>
					<Button
						type="button"
						variant="outline"
						onClick={resetFilters}
						className="min-h-11 rounded-lg">
						Reset filters
					</Button>
				</ResourceEmptyState>
			);
		}

		// Render the project-based task list.
		return (
			<section
				aria-label="Task groups"
				className="min-w-0">
				<TaskGroupList
					groups={groups}
					filteredTasks={filteredTasks}
					sortBy={filters.sortBy}
					now={now}
					onEdit={openEdit}
					onDelete={openDelete}
				/>
			</section>
		);
	}

	return (
		<section className="@container flex min-w-0 flex-col gap-5 sm:gap-6">
			{/* Display the compact tasks header. */}
			<TasksHeader
				onCreate={openCreate}
				actionRef={fallbackRef}
			/>

			{/* Display the complete task overview statistics. */}
			<TasksOverview tasksQuery={tasksQuery} />

			{/* Display the controlled search and filter panel. */}
			<div className="min-w-0 rounded-lg border border-border bg-card p-3 sm:p-4">
				<TaskFilters
					filters={filters}
					onChange={setFilters}
					projects={projects}
				/>
			</div>

			{/* Keep the supporting resource announcement mounted. */}
			<ResourceStatus {...dependencyStatus} />

			{/* Allow project information to be retried. */}
			{projectsQuery.isError && (
				<ResourceRetryNotice
					message="Project information could not be loaded."
					isFetching={projectsQuery.isFetching}
					onRetry={() => projectsQuery.refetch()}
				/>
			)}

			{/* Preserve cached tasks when background refresh fails. */}
			{tasksQuery.isError && tasksQuery.data && (
				<ResourceRetryNotice
					message="Showing cached tasks. Refresh failed."
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
			)}

			{/* Keep the list announcement mounted across transitions. */}
			<ResourceStatus {...listStatus} />

			{/* Render loading, error, empty, or grouped task states. */}
			{renderContent()}

			{/* Display the create and edit task dialog. */}
			<TaskFormDialog
				open={formOpen}
				task={editing}
				onOpenChange={handleFormOpenChange}
				onCloseAutoFocus={restoreFocus}
			/>

			{/* Confirm task deletion. */}
			<DeleteTaskDialog
				task={deleting}
				onClose={() => setDeleting(null)}
				onCloseAutoFocus={restoreFocus}
			/>
		</section>
	);
}
