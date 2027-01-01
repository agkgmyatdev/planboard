import { CheckCircleIcon } from "@phosphor-icons/react";

import { Progress } from "@/components/ui/progress";

import { cn } from "@/lib/utils";

import { getTodayCompletionStats } from "./planner-utils";

// Display completion progress for tasks due today.
export default function TodayProgress({ groups }) {
	// Calculate progress from the current task groups.
	const stats = getTodayCompletionStats(groups);

	// Hide progress when no tasks are scheduled for today.
	if (!stats || stats.totalTasks === 0) {
		return null;
	}

	// Retrieve the calculated completion statistics.
	const {
		totalTasks,
		completedTasks,
		remainingTasks,
		percentage,
		isComplete,
	} = stats;

	return (
		<section
			aria-label="Today's progress"
			className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
			{/* Display the heading and completion percentage. */}
			<div className="flex min-w-0 items-center justify-between gap-3">
				<div className="min-w-0 space-y-1">
					<h2 className="text-base font-semibold tracking-tight">
						Today&apos;s progress
					</h2>

					{/* Announce completion changes to assistive technology. */}
					<p
						className="text-xs leading-relaxed text-muted-foreground"
						aria-live="polite"
						aria-atomic="true">
						{completedTasks} of {totalTasks} tasks due today
						completed
					</p>
				</div>

				{/* Display the calculated percentage. */}
				<span
					className={cn(
						"shrink-0 text-2xl font-semibold tracking-tight tabular-nums",

						isComplete && "text-task-done",
					)}>
					{percentage}%
				</span>
			</div>

			{/* Display the accessible completion progress bar. */}
			<Progress
				value={percentage}
				aria-label="Tasks due today completion"
				aria-valuetext={`${completedTasks} of ${totalTasks} tasks completed`}
				className="h-1.5 w-full **:data-[slot=progress-indicator]:bg-task-done **:data-[slot=progress-indicator]:transition-none"
			/>

			{/* Display the remaining task count. */}
			{isComplete ? (
				<div className="flex min-w-0 items-center gap-2 text-xs font-medium text-task-done">
					<CheckCircleIcon
						weight="fill"
						className="size-4 shrink-0"
						aria-hidden="true"
					/>

					<span>All tasks due today are completed.</span>
				</div>
			) : (
				<p className="text-xs text-muted-foreground">
					{remainingTasks} remaining
				</p>
			)}
		</section>
	);
}
