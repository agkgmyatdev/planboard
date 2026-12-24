import { useSession } from "@/features/auth/use-session";

import { useProjects } from "@/features/projects/projects-queries";

import { useTasks } from "@/features/tasks/tasks-queries";

import {
	getDashboardGreeting,
	getDashboardTaskStats,
} from "@/features/dashboard/dashboard-utils";

import DashboardOverview from "@/features/dashboard/DashboardOverview";

import DashboardTaskChart from "@/features/dashboard/DashboardTaskChart";

import DashboardProjectProgress from "@/features/dashboard/DashboardProjectProgress";

import DashboardTaskDeadlines from "@/features/dashboard/DashboardTaskDeadlines";

import PageLoader from "@/components/PageLoader";

// Display the main workspace dashboard
export default function DashboardPage() {
	// Retrieve the authenticated user session
	const { user, isLoading } = useSession();

	// Retrieve workspace projects
	const projectsQuery = useProjects();

	// Retrieve workspace tasks
	const tasksQuery = useTasks();

	// Wait for the session to finish loading
	if (isLoading) {
		return <PageLoader />;
	}

	// Prevent rendering without an authenticated user
	if (!user) {
		return null;
	}

	// Use a consistent date for dashboard calculations
	const now = new Date();

	// Generate a time-based greeting
	const greeting = getDashboardGreeting(now);

	// Resolve the user's display name
	const displayName = user.name?.trim() || "there";

	// Calculate statistics only when task data is available
	const stats = Array.isArray(tasksQuery.data)
		? getDashboardTaskStats(tasksQuery.data, now)
		: null;

	return (
		<section className="flex min-w-0 flex-col gap-6">
			{/* Display the personalized dashboard heading */}
			<div className="space-y-1">
				<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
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

			{/* Display task distribution and project progress */}
			<div className="grid min-w-0 grid-cols-1 items-start gap-4 2xl:grid-cols-2">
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
