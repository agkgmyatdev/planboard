import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

// Display a reusable dashboard statistic
export default function DashboardStatCard({
	label,
	value,
	icon: Icon,
	isLoading = false,
	variant = "default",
}) {
	// Determine whether the statistic requires warning styling
	const isDestructive = variant === "destructive";

	return (
		<Card
			size="sm"
			aria-busy={isLoading}
			className="min-w-0 gap-4 border shadow-none ring-0">
			{/* Display the statistic label and icon */}
			<CardHeader className="flex flex-row items-center justify-between gap-3">
				<CardTitle className="text-sm font-medium text-muted-foreground">
					{label}
				</CardTitle>

				{/* Display the configured statistic icon */}
				{Icon && (
					<div
						className={cn(
							"flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",

							isDestructive &&
								"bg-destructive/10 text-destructive",
						)}>
						<Icon
							className="size-5"
							aria-hidden="true"
						/>
					</div>
				)}
			</CardHeader>

			{/* Display the statistic value or loading state */}
			<CardContent>
				{isLoading ? (
					<>
						{/* Announce loading to assistive technology */}
						<span className="sr-only">
							Loading {label.toLowerCase()}...
						</span>

						{/* Display a placeholder while loading */}
						<Skeleton className="h-9 w-20 rounded-md" />
					</>
				) : (
					<p
						className={cn(
							"text-3xl font-semibold tracking-tight tabular-nums",

							isDestructive && "text-destructive",
						)}>
						{/* Preserve zero and distinguish unavailable data */}
						{value ?? (
							<>
								<span aria-hidden="true">—</span>

								<span className="sr-only">Unavailable</span>
							</>
						)}
					</p>
				)}
			</CardContent>
		</Card>
	);
}
