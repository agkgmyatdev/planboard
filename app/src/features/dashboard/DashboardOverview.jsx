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

	// Announce resource transitions once.
	const statusMessage = getDashboardStatus(projectsQuery, tasksQuery);

	// Define the compact workspace statistics.
	const statistics = [
		{
			label: "Total projects",
			value: projectCount,
			icon: FolderSimpleIcon,
			isLoading: isProjectsLoading,
			variant: "projects",
		},
		{
			label: "Total tasks",
			value: stats?.totalTasks,
			icon: ListChecksIcon,
			isLoading: isTasksLoading,
			variant: "total-tasks",
		},
		{
			label: "Completed tasks",
			value: stats?.completedTasks,
			icon: CheckCircleIcon,
			isLoading: isTasksLoading,
			variant: "success",
		},
		{
			label: "Overdue tasks",
			value: stats?.overdueTasks,
			icon: ClockIcon,
			isLoading: isTasksLoading,
			variant: "destructive",
		},
	];

	return (
		<section
			aria-label="Workspace overview"
			className="min-w-0 space-y-3">
			{/* Keep resource announcements outside busy cards. */}
			<ResourceStatus message={statusMessage} />

			{/* Display project query errors. */}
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

			{/* Display task query errors. */}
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

			{/* Render responsive compact statistic cards. */}
			<div className="grid min-w-0 grid-cols-1 gap-3 @xs:grid-cols-2 @4xl:grid-cols-4">
				{statistics.map((stat) => (
					<DashboardStatCard
						key={stat.label}
						{...stat}
					/>
				))}
			</div>
		</section>
	);
}
