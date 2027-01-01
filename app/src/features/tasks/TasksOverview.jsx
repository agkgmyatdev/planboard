import { useMemo } from "react";

import {
	ListChecksIcon,
	FileTextIcon,
	ClockIcon,
	CheckCircleIcon,
} from "@phosphor-icons/react";

import DashboardStatCard from "../dashboard/DashboardStatCard";

import { getTaskOverviewStats } from "./task-overview";

// Display the authenticated user's task overview statistics.
export default function TasksOverview({ tasksQuery }) {
	// Preserve the original task query data.
	const tasks = tasksQuery.data;

	// Determine whether task data is available.
	const hasTaskData = Array.isArray(tasks);

	// Show loading states only when task data is missing.
	const isLoading = tasksQuery.isPending && !hasTaskData;

	// Recalculate statistics only when task data changes.
	const stats = useMemo(() => getTaskOverviewStats(tasks), [tasks]);

	// Define compact task statistic cards.
	const statistics = [
		{
			label: "Total tasks",
			value: stats?.totalTasks,
			icon: ListChecksIcon,
			variant: "total-tasks",
		},
		{
			label: "Todo",
			value: stats?.todoTasks,
			icon: FileTextIcon,
			variant: "tasks",
		},
		{
			label: "In progress",
			value: stats?.inProgressTasks,
			icon: ClockIcon,
			variant: "warning",
		},
		{
			label: "Completed",
			value: stats?.completedTasks,
			icon: CheckCircleIcon,
			variant: "success",
		},
	];

	return (
		<section
			aria-label="Task overview"
			className="grid min-w-0 grid-cols-1 gap-3 @xs:grid-cols-2 @4xl:grid-cols-4">
			{/* Render responsive task statistic cards. */}
			{statistics.map((statistic) => (
				<DashboardStatCard
					key={statistic.label}
					{...statistic}
					isLoading={isLoading}
				/>
			))}
		</section>
	);
}
