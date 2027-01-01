import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

// Define semantic colors for workspace statistic cards.
const STAT_VARIANTS = {
	default: {
		icon: "bg-muted text-muted-foreground",
		value: "text-foreground",
	},

	projects: {
		icon: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
		value: "text-violet-700 dark:text-violet-400",
	},

	"total-tasks": {
		icon: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400",
		value: "text-fuchsia-700 dark:text-fuchsia-400",
	},

	tasks: {
		icon: "bg-task-todo/10 text-task-todo",
		value: "text-task-todo",
	},

	warning: {
		icon: "bg-task-in-progress/10 text-task-in-progress",
		value: "text-task-in-progress",
	},

	success: {
		icon: "bg-task-done/10 text-task-done",
		value: "text-task-done",
	},

	destructive: {
		icon: "bg-task-overdue/10 text-task-overdue",
		value: "text-task-overdue",
	},
};

// Display a compact reusable workspace statistic.
export default function DashboardStatCard({
	label,
	value,
	icon: Icon,
	isLoading = false,
	variant = "default",
}) {
	// Resolve the requested variant with a safe fallback.
	const styles = STAT_VARIANTS[variant] ?? STAT_VARIANTS.default;

	return (
		<Card
			size="sm"
			aria-busy={isLoading}
			className="min-w-0 gap-2 rounded-lg border border-border bg-card py-3 shadow-none ring-0">
			{/* Display the statistic label and icon. */}
			<CardHeader className="flex min-w-0 flex-row items-center justify-between gap-2 px-3">
				<CardTitle className="min-w-0 wrap-break-word text-sm leading-snug font-medium text-muted-foreground">
					{label}
				</CardTitle>

				{/* Display a consistent semantic statistic icon. */}
				{Icon && (
					<div
						className={cn(
							"flex size-8 shrink-0 items-center justify-center rounded-md",
							styles.icon,
						)}>
						<Icon
							weight="duotone"
							className="size-[18px]"
							aria-hidden="true"
						/>
					</div>
				)}
			</CardHeader>

			{/* Display the statistic value or loading state. */}
			<CardContent className="min-w-0 px-3">
				{isLoading ? (
					<>
						{/* Preserve the accessible loading description. */}
						<span className="sr-only">
							Loading {label.toLowerCase()}...
						</span>

						{/* Match the approximate statistic text height. */}
						<Skeleton className="h-8 w-16 max-w-full rounded-md sm:h-9" />
					</>
				) : (
					<p
						className={cn(
							"min-w-0 wrap-break-word text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl",

							value == null
								? "text-muted-foreground"
								: styles.value,
						)}>
						{/* Preserve zero and distinguish unavailable data. */}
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
