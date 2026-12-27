import {
	FolderSimpleIcon,
	ListChecksIcon,
	CheckCircleIcon,
	ClockIcon,
} from "@phosphor-icons/react";

import { ResourceRetryNotice } from "@/components/ResourceStates";
import ResourceStatus from "@/components/ResourceStatus";

import { getDashboardStatus } from "./dashboard-status";

import DashboardStatCard from "./DashboardStatCard";

// Display the main dashboard statistics.
export default function DashboardOverview({
	projectsQuery,
	tasksQuery,
	stats,
}) {
	// Determine whether project and task data are available.
	const hasProjectData = Array.isArray(projectsQuery.data);

	const hasTaskData = Array.isArray(tasksQuery.data);

	// Calculate the total number of projects.
	const projectCount = hasProjectData ? projectsQuery.data.length : null;

	// Track independent loading states.
	const isProjectsLoading = projectsQuery.isPending && !hasProjectData;

	const isTasksLoading = tasksQuery.isPending && !hasTaskData;

	// Announce resource transitions once without repeating every card.
	const statusMessage = getDashboardStatus(projectsQuery, tasksQuery);

	return (
		<section
			aria-label="Workspace overview"
			className="space-y-4">
			{/* Keep the dashboard live region outside busy statistic cards. */}
			<ResourceStatus message={statusMessage} />

			{/* Display project query errors */}
			{projectsQuery.isError && (
				<ResourceRetryNotice
					message={
						hasProjectData
							? "Showing cached project statistics. Refresh failed."
							: "Project statistics could not be loaded."
					}
					isFetching={projectsQuery.isFetching}
					onRetry={() => projectsQuery.refetch()}
				/>
			)}

			{/* Display task query errors */}
			{tasksQuery.isError && (
				<ResourceRetryNotice
					message={
						hasTaskData
							? "Showing cached task statistics. Refresh failed."
							: "Task statistics could not be loaded."
					}
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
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

				{/* Display overdue tasks using a consistent red color */}
				<DashboardStatCard
					label="Overdue tasks"
					value={stats?.overdueTasks}
					icon={ClockIcon}
					isLoading={isTasksLoading}
					variant="destructive"
				/>
			</div>
		</section>
	);
}
