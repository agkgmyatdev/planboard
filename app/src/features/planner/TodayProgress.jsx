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
			className="min-w-0 space-y-4 rounded-xl border bg-card p-4 sm:p-5">
			{/* Display the heading and completion percentage. */}
			<div className="flex items-center justify-between gap-4">
				<div className="min-w-0 space-y-1">
					<h2 className="text-sm font-semibold">
						Today&apos;s progress
					</h2>

					<p
						className="text-xs text-muted-foreground"
						aria-live="polite"
						aria-atomic="true">
						{completedTasks} of {totalTasks} tasks due today
						completed
					</p>
				</div>

				{/* Display the calculated percentage. */}
				<span
					className={cn(
						"shrink-0 text-2xl font-semibold tabular-nums tracking-tight",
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
				className={cn(
					"h-2 w-full",
					isComplete &&
						"**:data-[slot=progress-indicator]:bg-task-done",
					"motion-reduce:[&_[data-slot=progress-indicator]]:transition-none",
				)}
			/>

			{/* Display the remaining task count. */}
			{isComplete ? (
				<div className="flex items-center gap-2 text-xs font-medium text-task-done">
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
