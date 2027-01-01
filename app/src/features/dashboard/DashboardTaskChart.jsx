import { lazy, Suspense } from "react";

import { ChartPieIcon } from "@phosphor-icons/react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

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
			size="sm"
			aria-busy={isLoading}
			className="min-w-0 gap-4 rounded-lg border border-border bg-card shadow-none ring-0">
			{/* Display the chart heading. */}
			<CardHeader>
				<CardTitle
					as="h2"
					className="text-base font-semibold">
					Task status
				</CardTitle>
			</CardHeader>

			<CardContent className="@container">
				{isLoading ? (
					/* Display a compact loading placeholder. */
					<div className="grid min-w-0 grid-cols-1 items-center gap-4 @lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
						<Skeleton className="mx-auto aspect-square w-full max-w-48 rounded-full" />

						<div className="space-y-3">
							{Array.from({ length: 3 }, (_, index) => (
								<div
									key={index}
									className="flex items-center justify-between gap-3">
									<Skeleton className="h-4 w-20 max-w-full" />

									<Skeleton className="h-4 w-6 shrink-0" />
								</div>
							))}
						</div>
					</div>
				) : !stats ? (
					/* Display the unavailable data state. */
					<div className="grid min-h-48 place-items-center">
						<p className="text-center text-sm text-muted-foreground">
							Task overview unavailable.
						</p>
					</div>
				) : stats.totalTasks === 0 ? (
					/* Display the empty task state. */
					<div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
						<div className="flex size-11 items-center justify-center rounded-lg bg-muted">
							<ChartPieIcon
								aria-hidden="true"
								className="size-6 text-muted-foreground"
							/>
						</div>

						<p className="font-medium">No tasks yet</p>

						<p className="text-sm text-muted-foreground">
							Create tasks to see your progress here.
						</p>
					</div>
				) : (
					/* Display the responsive chart and status legend. */
					<div className="grid min-w-0 grid-cols-1 items-center gap-4 @lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
						{/* Load the chart renderer on demand. */}
						<Suspense
							fallback={
								<Skeleton className="mx-auto aspect-square w-full max-w-48 rounded-full" />
							}>
							<DashboardStatusDonut
								chartData={chartData}
								chartConfig={chartConfig}
								percentage={stats.percentage}
							/>
						</Suspense>

						{/* Provide visible and accessible status totals. */}
						<ul
							aria-label="Task status distribution"
							className="min-w-0 divide-y">
							{chartData.map((item) => (
								<li
									key={item.status}
									className="flex min-w-0 items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0">
									<div className="flex min-w-0 items-center gap-2">
										{/* Display the matching status color. */}
										<span
											aria-hidden="true"
											className="size-2.5 shrink-0 rounded-full"
											style={{
												backgroundColor:
													chartConfig[item.status]
														.color,
											}}
										/>

										{/* Display the status label. */}
										<span className="wrap-break-word text-muted-foreground">
											{chartConfig[item.status].label}
										</span>
									</div>

									{/* Display the task count. */}
									<span className="shrink-0 font-semibold tabular-nums">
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
