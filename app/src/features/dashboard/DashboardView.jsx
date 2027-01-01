import { useMemo } from "react";

import { useSession } from "@/features/auth/use-session";
import { useProjects } from "@/features/projects/projects-queries";
import { useTasks } from "@/features/tasks/tasks-queries";

import PageLoader from "@/components/PageLoader";

import { useDashboardClock } from "./use-dashboard-clock";

import { getDashboardGreeting, getDashboardTaskStats } from "./dashboard-utils";

import DashboardHeader from "./DashboardHeader";
import DashboardOverview from "./DashboardOverview";
import DashboardTaskChart from "./DashboardTaskChart";
import DashboardProjectProgress from "./DashboardProjectProgress";
import DashboardTaskDeadlines from "./DashboardTaskDeadlines";

// Display and manage the workspace dashboard.
export default function DashboardView() {
	// Retrieve the authenticated user session.
	const { user, isLoading } = useSession();

	// Retrieve workspace projects.
	const projectsQuery = useProjects();

	// Retrieve workspace tasks.
	const tasksQuery = useTasks();

	// Synchronize the dashboard with the current local time.
	const now = useDashboardClock();

	// Preserve the current task data reference.
	const tasks = tasksQuery.data;

	// Recalculate statistics only when tasks or the clock change.
	const stats = useMemo(
		() => (Array.isArray(tasks) ? getDashboardTaskStats(tasks, now) : null),
		[tasks, now],
	);

	// Display loading inside the existing workspace.
	if (isLoading) {
		return <PageLoader fullScreen={false} />;
	}

	// Prevent rendering without an authenticated user.
	if (!user) {
		return null;
	}

	// Generate the current greeting.
	const greeting = getDashboardGreeting(now);

	// Resolve the user's display name.
	const displayName = user.name?.trim() || "there";

	return (
		<section className="@container flex min-w-0 flex-col gap-5 sm:gap-6">
			{/* Display the welcome header and quick creation actions. */}
			<DashboardHeader
				greeting={greeting}
				displayName={displayName}
				now={now}
			/>

			{/* Display the main workspace statistics. */}
			<DashboardOverview
				projectsQuery={projectsQuery}
				tasksQuery={tasksQuery}
				stats={stats}
			/>

			{/* Prioritize upcoming and overdue tasks. */}
			<DashboardTaskDeadlines
				tasksQuery={tasksQuery}
				projectsQuery={projectsQuery}
				now={now}
			/>

			{/* Display responsive workspace analytics. */}
			<div className="grid min-w-0 grid-cols-1 items-start gap-4 @4xl:grid-cols-2">
				{/* Display the task status distribution. */}
				<DashboardTaskChart
					stats={stats}
					isLoading={tasksQuery.isPending && !stats}
				/>

				{/* Display project completion progress. */}
				<DashboardProjectProgress
					projectsQuery={projectsQuery}
					tasksQuery={tasksQuery}
				/>
			</div>
		</section>
	);
}
