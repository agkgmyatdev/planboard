import { Pie, PieChart } from "recharts";

import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

// Define the initial compact chart dimensions.
const initialDimension = {
	width: 192,
	height: 192,
};

// Render the task chart only when its lazy module is loaded.
export default function DashboardStatusDonut({
	chartData,
	chartConfig,
	percentage,
}) {
	// Exclude empty status segments from the chart.
	const visibleSegments = chartData.filter((item) => item.count > 0);

	return (
		<div className="relative mx-auto w-full max-w-48 shrink-0">
			{/* Render the compact task status donut chart. */}
			<ChartContainer
				config={chartConfig}
				initialDimension={initialDimension}
				className="mx-auto aspect-square w-full">
				<PieChart>
					{/* Display the active task status information. */}
					<ChartTooltip
						cursor={false}
						content={
							<ChartTooltipContent
								hideLabel
								nameKey="status"
							/>
						}
					/>

					{/* Display non-empty task status segments. */}
					<Pie
						data={visibleSegments}
						dataKey="count"
						nameKey="status"
						innerRadius="76%"
						outerRadius="96%"
						stroke="none"
						isAnimationActive={false}
					/>
				</PieChart>
			</ChartContainer>

			{/* Display the overall task completion rate. */}
			<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
				<span className="text-2xl font-semibold tracking-tight tabular-nums">
					{percentage}%
				</span>

				<span className="text-xs text-muted-foreground">Completed</span>
			</div>
		</div>
	);
}
