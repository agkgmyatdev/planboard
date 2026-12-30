import { useCallback, useMemo, useState } from "react";

import {
	ClockIcon,
	SunIcon,
	CheckCircleIcon,
	PlusIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import ResourceStatus from "@/components/ResourceStatus";

import {
	ResourceEmptyState,
	ResourceErrorState,
	ResourceRetryNotice,
} from "@/components/ResourceStates";

import { getResourceDependencyStatus } from "@/lib/resource-status";
import { useDialogFocus } from "@/lib/use-dialog-focus";

import { useProjects } from "../projects/projects-queries";

import { useTasks } from "../tasks/tasks-queries";
import { useTaskDay } from "../tasks/use-task-day";

import TaskFormDialog from "../tasks/TaskFormDialog";
import DeleteTaskDialog from "../tasks/DeleteTaskDialog";

import DashboardStatCard from "../dashboard/DashboardStatCard";

import { getTodayTaskGroups } from "./planner-utils";

import TodayTaskSection from "./TodayTaskSection";
import TodayProgress from "./TodayProgress";

// Format the current local calendar date.
const dateFormatter = new Intl.DateTimeFormat("en", {
	dateStyle: "full",
});

// Display and manage the daily task planner.
export default function TodayView() {
	// Retrieve resources for the authenticated user.
	const tasksQuery = useTasks();

	const projectsQuery = useProjects();

	// Preserve the current resource collections.
	const tasks = tasksQuery.data;

	const projects = projectsQuery.data;

	// Synchronize the current local calendar day.
	const now = useTaskDay();

	// Manage create and edit dialog state.
	const [editing, setEditing] = useState(null);

	const [formOpen, setFormOpen] = useState(false);

	// Track the task selected for deletion.
	const [deleting, setDeleting] = useState(null);

	// Preserve accessible dialog focus restoration.
	const { fallbackRef, rememberOpener, restoreFocus } = useDialogFocus();

	// Determine whether resource data is available.
	const hasTaskData = Array.isArray(tasks);

	const hasProjectData = Array.isArray(projects);

	// Build an efficient project lookup map.
	const projectMap = useMemo(
		() =>
			new Map(
				(Array.isArray(projects) ? projects : []).map((project) => [
					project.id,
					project,
				]),
			),
		[projects],
	);

	// Recalculate task groups when their inputs change.
	const groups = useMemo(
		() => (Array.isArray(tasks) ? getTodayTaskGroups(tasks, now) : null),
		[tasks, now],
	);

	// Count tasks visible in the daily planner.
	const totalTasks = groups
		? groups.overdue.length + groups.today.length + groups.completed.length
		: 0;

	// Track the initial resource loading states.
	const isLoading = tasksQuery.isPending && !hasTaskData;

	const projectsLoading = projectsQuery.isPending && !hasProjectData;

	// Determine whether supporting project data is needed.
	const needsProjects = Boolean(
		groups &&
		[...groups.overdue, ...groups.today, ...groups.completed].some(
			(task) => task.projectId,
		),
	);

	// Announce resource transitions independently.
	const taskStatus = getResourceDependencyStatus(tasksQuery, "tasks");

	const projectStatus = getResourceDependencyStatus(
		projectsQuery,
		"projects",
		needsProjects,
	);

	// Open the task dialog in create mode.
	function openCreate(event) {
		rememberOpener(event.currentTarget);

		setEditing(null);

		setFormOpen(true);
	}

	// Open the existing task edit dialog.
	const openEdit = useCallback(
		(task, opener) => {
			rememberOpener(opener);

			setEditing(task);

			setFormOpen(true);
		},
		[rememberOpener],
	);

	// Open the existing delete confirmation dialog.
	const openDelete = useCallback(
		(task, opener) => {
			rememberOpener(opener);

			setDeleting(task);
		},
		[rememberOpener],
	);

	// Synchronize the controlled task form state.
	function handleFormOpenChange(nextOpen) {
		setFormOpen(nextOpen);

		if (!nextOpen) {
			setEditing(null);
		}
	}

	return (
		<section className="flex min-w-0 flex-col gap-6">
			{/* Page heading and primary task action. */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold tracking-tight">
						Today
					</h1>

					<p className="text-sm text-muted-foreground">
						{dateFormatter.format(now)}
					</p>
				</div>

				{/* Create a task with today's date preselected. */}
				<Button
					ref={fallbackRef}
					type="button"
					onClick={openCreate}
					className="min-h-11 w-full sm:w-auto">
					<PlusIcon aria-hidden="true" />
					New task
				</Button>
			</div>

			{/* Announce task resource transitions. */}
			<ResourceStatus {...taskStatus} />

			{/* Announce supporting project transitions. */}
			<ResourceStatus {...projectStatus} />

			{/* Preserve cached tasks during refresh failures. */}
			{tasksQuery.isError && hasTaskData && (
				<ResourceRetryNotice
					message="Showing cached tasks. Refresh failed."
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
			)}

			{/* Handle project errors without blocking tasks. */}
			{needsProjects && projectsQuery.isError && (
				<ResourceRetryNotice
					message={
						hasProjectData
							? "Showing cached projects. Refresh failed."
							: "Project information is temporarily unavailable."
					}
					isFetching={projectsQuery.isFetching}
					onRetry={() => projectsQuery.refetch()}
				/>
			)}

			{/* Handle unavailable task data. */}
			{tasksQuery.isError && !hasTaskData ? (
				<ResourceErrorState
					title="Unable to load today's tasks"
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
			) : (
				<div
					role="group"
					aria-label="Daily planner overview"
					className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
					{/* Display overdue tasks. */}
					<DashboardStatCard
						label="Overdue"
						value={groups?.overdue.length}
						icon={ClockIcon}
						variant="destructive"
						isLoading={isLoading}
					/>

					{/* Display incomplete tasks due today. */}
					<DashboardStatCard
						label="Due today"
						value={groups?.today.length}
						icon={SunIcon}
						variant="default"
						isLoading={isLoading}
					/>

					{/* Display completed tasks due today. */}
					<DashboardStatCard
						label="Completed · Due today"
						value={groups?.completed.length}
						icon={CheckCircleIcon}
						variant="success"
						isLoading={isLoading}
					/>
				</div>
			)}

			{/* Display daily completion progress. */}
			<TodayProgress groups={groups} />

			{/* Display the empty daily planner state. */}
			{groups && totalTasks === 0 && (
				<ResourceEmptyState
					icon={CheckCircleIcon}
					title="Nothing scheduled for today"
					description="You have no overdue or scheduled tasks for today.">
					<Button
						type="button"
						onClick={openCreate}
						className="min-h-11">
						<PlusIcon aria-hidden="true" />
						New task
					</Button>
				</ResourceEmptyState>
			)}

			{/* Display the daily planner task sections. */}
			{groups && totalTasks > 0 && (
				<div className="flex min-w-0 flex-col gap-4">
					<TodayTaskSection
						title="Overdue"
						tasks={groups.overdue}
						variant="overdue"
						now={now}
						projectMap={projectMap}
						projectsLoading={projectsLoading}
						onEdit={openEdit}
						rescheduleFocusRef={fallbackRef}
						enableRescheduling
						onDelete={openDelete}
					/>

					<TodayTaskSection
						title="Due Today"
						tasks={groups.today}
						now={now}
						projectMap={projectMap}
						projectsLoading={projectsLoading}
						onEdit={openEdit}
						rescheduleFocusRef={fallbackRef}
						enableRescheduling
						onDelete={openDelete}
					/>

					<TodayTaskSection
						title="Completed · Due today"
						tasks={groups.completed}
						variant="completed"
						now={now}
						projectMap={projectMap}
						projectsLoading={projectsLoading}
						onEdit={openEdit}
						onDelete={openDelete}
					/>
				</div>
			)}

			{/* Shared dialog for creating and editing tasks. */}
			<TaskFormDialog
				open={formOpen}
				task={editing}
				defaultToToday
				onOpenChange={handleFormOpenChange}
				onCloseAutoFocus={restoreFocus}
			/>

			{/* Reuse the existing delete confirmation dialog. */}
			<DeleteTaskDialog
				task={deleting}
				onClose={() => setDeleting(null)}
				onCloseAutoFocus={restoreFocus}
			/>
		</section>
	);
}
