import { Pie, PieChart } from "recharts";

import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

// Render the task chart only when its lazy module is loaded.
export default function DashboardStatusDonut({
	chartData,
	chartConfig,
	percentage,
}) {
	return (
		<div className="relative mx-auto w-full max-w-60 shrink-0">
			{/* Render the task status donut chart */}
			<ChartContainer
				config={chartConfig}
				className="mx-auto aspect-square w-full">
				<PieChart>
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
						data={chartData.filter((item) => item.count > 0)}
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
					{percentage}%
				</span>

				<span className="text-xs text-muted-foreground">Completed</span>
			</div>
		</div>
	);
}
