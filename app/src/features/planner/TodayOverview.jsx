import { ClockIcon, SunIcon, CheckCircleIcon } from "@phosphor-icons/react";

import DashboardStatCard from "../dashboard/DashboardStatCard";

// Display compact daily planner statistics.
export default function TodayOverview({ groups, isLoading = false }) {
	// Define the daily planner statistic cards.
	const statistics = [
		{
			label: "Overdue",

			value: groups?.overdue.length,

			icon: ClockIcon,

			variant: "destructive",
		},
		{
			label: "Due today",

			value: groups?.today.length,

			icon: SunIcon,

			variant: "warning",
		},
		{
			label: "Completed · Due today",

			value: groups?.completed.length,

			icon: CheckCircleIcon,

			variant: "success",
		},
	];

	return (
		<div
			role="group"
			aria-label="Daily planner overview"
			className="grid min-w-0 grid-cols-1 gap-3 @lg:grid-cols-3">
			{/* Render responsive daily statistic cards. */}
			{statistics.map((statistic) => (
				<DashboardStatCard
					key={statistic.label}
					{...statistic}
					isLoading={isLoading}
				/>
			))}
		</div>
	);
}
