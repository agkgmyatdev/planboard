import { Pie, PieChart } from "recharts";

import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

// Define chart colors using shared task status tokens
const chartConfig = {
	count: {
		label: "Tasks",
	},

	todo: {
		label: "Todo",
		color: "var(--task-todo)",
	},

	"in-progress": {
		label: "In Progress",
		color: "var(--task-in-progress)",
	},

	done: {
		label: "Done",
		color: "var(--task-done)",
	},
};

// Display the task status distribution
export default function DashboardTaskChart({ stats, isLoading = false }) {
	// Transform dashboard statistics into chart data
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
				<CardTitle>Task status</CardTitle>

				<CardDescription>
					Breakdown of tasks by their current status.
				</CardDescription>
			</CardHeader>

			<CardContent>
				{isLoading ? (
					// Display a placeholder while loading
					<Skeleton className="mx-auto size-60 max-w-full rounded-full" />
				) : !stats ? (
					// Display the unavailable state
					<div className="grid min-h-60 place-items-center">
						<p className="text-sm text-muted-foreground">
							Task overview unavailable.
						</p>
					</div>
				) : stats.totalTasks === 0 ? (
					// Display the empty state
					<div className="flex min-h-60 flex-col items-center justify-center gap-2">
						<p className="font-medium">No tasks yet</p>

						<p className="text-center text-sm text-muted-foreground">
							Create tasks to see your progress here.
						</p>
					</div>
				) : (
					<div className="flex min-w-0 flex-col items-center gap-6 sm:flex-row">
						<div className="relative mx-auto w-full max-w-60 shrink-0">
							{/* Render the task status donut chart */}
							<ChartContainer
								config={chartConfig}
								className="mx-auto aspect-square w-full">
								<PieChart>
									{/* Display the task status tooltip */}
									<ChartTooltip
										cursor={false}
										content={
											<ChartTooltipContent
												hideLabel
												nameKey="status"
											/>
										}
									/>

									{/* Display non-empty status segments */}
									<Pie
										data={chartData.filter(
											(item) => item.count > 0,
										)}
										dataKey="count"
										nameKey="status"
										innerRadius="70%"
										outerRadius="93%"
										stroke="none"
										isAnimationActive={false}
									/>
								</PieChart>
							</ChartContainer>

							{/* Display the completion rate */}
							<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
								<span className="text-3xl font-semibold tracking-tight tabular-nums">
									{stats.percentage}%
								</span>

								<span className="text-xs text-muted-foreground">
									Completed
								</span>
							</div>
						</div>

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
