import {
	FolderSimpleIcon,
	ListChecksIcon,
	CheckCircleIcon,
	ClockIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import DashboardStatCard from "./DashboardStatCard";

// Display the main dashboard statistics
export default function DashboardOverview({
	projectsQuery,
	tasksQuery,
	stats,
}) {
	// Determine whether project and task data are available
	const hasProjectData = Array.isArray(projectsQuery.data);

	const hasTaskData = Array.isArray(tasksQuery.data);

	// Calculate the total number of projects
	const projectCount = hasProjectData ? projectsQuery.data.length : null;

	// Track independent loading states
	const isProjectsLoading = projectsQuery.isPending && !hasProjectData;

	const isTasksLoading = tasksQuery.isPending && !hasTaskData;

	// Determine whether overdue tasks require attention
	const hasOverdueTasks = (stats?.overdueTasks ?? 0) > 0;

	return (
		<section
			aria-label="Workspace overview"
			className="space-y-4">
			{/* Display project query errors */}
			{projectsQuery.isError && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						{hasProjectData
							? "Showing cached project statistics. Refresh failed."
							: "Project statistics could not be loaded."}
					</p>

					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={projectsQuery.isFetching}
						onClick={() => projectsQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Display task query errors */}
			{tasksQuery.isError && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						{hasTaskData
							? "Showing cached task statistics. Refresh failed."
							: "Task statistics could not be loaded."}
					</p>

					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={tasksQuery.isFetching}
						onClick={() => tasksQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Responsive dashboard statistics grid */}
			<div className="grid min-w-0 grid-cols-1 gap-4 @xs:grid-cols-2 @4xl:grid-cols-4">
				{/* Total projects */}
				<DashboardStatCard
					label="Total projects"
					value={projectCount}
					icon={FolderSimpleIcon}
					isLoading={isProjectsLoading}
					variant="projects"
				/>

				{/* Total tasks */}
				<DashboardStatCard
					label="Total tasks"
					value={stats?.totalTasks}
					icon={ListChecksIcon}
					isLoading={isTasksLoading}
					variant="tasks"
				/>

				{/* Completed tasks */}
				<DashboardStatCard
					label="Completed tasks"
					value={stats?.completedTasks}
					icon={CheckCircleIcon}
					isLoading={isTasksLoading}
					variant="success"
				/>

				{/* Overdue tasks */}
				<DashboardStatCard
					label="Overdue tasks"
					value={stats?.overdueTasks}
					icon={ClockIcon}
					isLoading={isTasksLoading}
					variant={hasOverdueTasks ? "destructive" : "default"}
				/>
			</div>
		</section>
	);
}
