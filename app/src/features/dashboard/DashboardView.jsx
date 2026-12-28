import { useMemo } from "react";

import { useSession } from "@/features/auth/use-session";
import { useProjects } from "@/features/projects/projects-queries";
import { useTasks } from "@/features/tasks/tasks-queries";

import PageLoader from "@/components/PageLoader";

import { useDashboardClock } from "./use-dashboard-clock";
import { getDashboardGreeting, getDashboardTaskStats } from "./dashboard-utils";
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

	// Recalculate statistics only when tasks or the clock snapshot change.
	const stats = useMemo(
		() => (Array.isArray(tasks) ? getDashboardTaskStats(tasks, now) : null),
		[tasks, now],
	);

	// Wait for the session to finish loading.
	if (isLoading) {
		return <PageLoader />;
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
		<section className="@container flex min-w-0 flex-col gap-6">
			{/* Display the personalized dashboard heading */}
			<div className="space-y-1">
				<h1 className="wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">
					{greeting}, {displayName}
				</h1>

				<p className="text-sm text-muted-foreground">
					Here's an overview of your projects and tasks.
				</p>
			</div>

			{/* Display the workspace statistics */}
			<DashboardOverview
				projectsQuery={projectsQuery}
				tasksQuery={tasksQuery}
				stats={stats}
			/>

			{/* Display dashboard analytics */}
			<div className="grid min-w-0 grid-cols-1 items-start gap-4 @4xl:grid-cols-2">
				<DashboardTaskChart
					stats={stats}
					isLoading={tasksQuery.isPending && !stats}
				/>

				<DashboardProjectProgress
					projectsQuery={projectsQuery}
					tasksQuery={tasksQuery}
				/>
			</div>

			{/* Display upcoming and overdue tasks */}
			<DashboardTaskDeadlines
				tasksQuery={tasksQuery}
				projectsQuery={projectsQuery}
				now={now}
			/>
		</section>
	);
}
