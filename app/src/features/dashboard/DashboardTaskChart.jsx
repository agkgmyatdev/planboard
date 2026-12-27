import { lazy, Suspense } from "react";

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

import { TASK_STATUS_CHART_CONFIG } from "@/lib/task-metadata";

// Load the chart renderer only when task data exists.
const DashboardStatusDonut = lazy(() => import("./DashboardStatusDonut"));

// Define chart colors using shared task status tokens.
const chartConfig = {
	count: {
		label: "Tasks",
	},

	...TASK_STATUS_CHART_CONFIG,
};

// Display the task status distribution.
export default function DashboardTaskChart({ stats, isLoading = false }) {
	// Transform dashboard statistics into chart data.
	const chartData = stats
		? [
				{
					status: "todo",
					count: stats.todoTasks,
					fill: "var(--color-todo)",
				},
				{
					status: "in-progress",
					count: stats.inProgressTasks,
					fill: "var(--color-in-progress)",
				},
				{
					status: "done",
					count: stats.completedTasks,
					fill: "var(--color-done)",
				},
			]
		: [];

	return (
		<Card
			aria-busy={isLoading}
			className="min-w-0 border shadow-none ring-0">
			{/* Display the chart heading */}
			<CardHeader>
				<CardTitle as="h2">Task status</CardTitle>

				<CardDescription>
					Breakdown of tasks by their current status.
				</CardDescription>
			</CardHeader>

			<CardContent className="@container">
				{isLoading ? (
					// Display a placeholder while loading.
					<Skeleton className="mx-auto size-60 max-w-full rounded-full" />
				) : !stats ? (
					// Display the unavailable state.
					<div className="grid min-h-60 place-items-center">
						<p className="text-sm text-muted-foreground">
							Task overview unavailable.
						</p>
					</div>
				) : stats.totalTasks === 0 ? (
					// Display the empty state.
					<div className="flex min-h-60 flex-col items-center justify-center gap-2">
						<p className="font-medium">No tasks yet</p>

						<p className="text-center text-sm text-muted-foreground">
							Create tasks to see your progress here.
						</p>
					</div>
				) : (
					<div className="flex min-w-0 flex-col items-center gap-6 @lg:flex-row">
						{/* Load the chart renderer on demand */}
						<Suspense
							fallback={
								<Skeleton className="mx-auto size-60 max-w-full shrink-0 rounded-full" />
							}>
							<DashboardStatusDonut
								chartData={chartData}
								chartConfig={chartConfig}
								percentage={stats.percentage}
							/>
						</Suspense>

						{/* Display the task status legend */}
						<ul
							aria-label="Task status distribution"
							className="w-full min-w-0 flex-1 space-y-3">
							{chartData.map((item) => (
								<li
									key={item.status}
									className="flex items-center justify-between gap-3 text-sm">
									<div className="flex items-center gap-2">
										{/* Display the matching status color */}
										<span
											aria-hidden="true"
											className="size-2.5 shrink-0 rounded-full"
											style={{
												backgroundColor:
													chartConfig[item.status]
														.color,
											}}
										/>

										{/* Display the status label */}
										<span className="text-muted-foreground">
											{chartConfig[item.status].label}
										</span>
									</div>

									{/* Display the task count */}
									<span className="font-medium tabular-nums">
										{item.count}
									</span>
								</li>
							))}
						</ul>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
