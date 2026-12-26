import { useMemo } from "react";
import { CaretDownIcon, FolderSimpleIcon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { cn } from "@/lib/utils";

import { getProjectColor } from "@/features/projects/project-colors";
import { getProjectTaskStats } from "./task-utils";
import TaskListItem from "./TaskListItem";

// Display an expandable project task group.
export default function TaskProjectGroup({
	group,
	visibleTasks = group.tasks,
	now,
	onEdit,
	onDelete,
}) {
	// Derive statistics from the full task group.
	const { totalTasks, completedTasks, percentage } = useMemo(
		() => getProjectTaskStats(group.tasks),
		[group.tasks],
	);

	// Determine whether every task is completed.
	const isComplete = totalTasks > 0 && completedTasks === totalTasks;

	return (
		<Card className="min-w-0 gap-0 border py-0 shadow-none ring-0">
			{/* Keep the project group expanded initially */}
			<Collapsible defaultOpen>
				{/* Accessible project group heading */}
				<h2>
					<CollapsibleTrigger asChild>
						<button
							type="button"
							className="group flex w-full min-w-0 items-center gap-3 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
							{/* Project icon and configured color */}
							<span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted">
								<FolderSimpleIcon
									weight="duotone"
									className="size-6 text-muted-foreground"
									style={{
										color: getProjectColor(
											group.project?.color,
										),
									}}
									aria-hidden="true"
								/>
							</span>

							{/* Project name and total task count */}
							<span className="min-w-0 flex-1 space-y-1">
								<span className="block wrap-break-word text-base font-semibold tracking-tight">
									{group.name}
								</span>

								<span className="block text-xs text-muted-foreground">
									{totalTasks}{" "}
									{totalTasks === 1 ? "task" : "tasks"}
								</span>
							</span>

							{/* Rotate the indicator when expanded */}
							<CaretDownIcon
								className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
								aria-hidden="true"
							/>
						</button>
					</CollapsibleTrigger>
				</h2>

				{/* Keep progress visible when the group is collapsed */}
				<div className="space-y-2 px-4 pb-4">
					{/* Completion count and percentage */}
					<div className="flex items-center justify-between gap-2">
						<p className="text-xs text-muted-foreground">
							{completedTasks} of {totalTasks} tasks completed
						</p>

						<span
							className={cn(
								"text-sm font-semibold tabular-nums",

								isComplete &&
									"text-emerald-600 dark:text-emerald-400",
							)}>
							{percentage}%
						</span>
					</div>

					{/* Reflect completion from the current task data */}
					<Progress
						value={percentage}
						aria-label={`${group.name} completion progress`}
						className={cn(
							"h-2 w-full",

							isComplete &&
								"**:data-[slot=progress-indicator]:bg-emerald-600",
						)}
					/>

					{/* Show a message when every task is completed */}
					{isComplete && (
						<p
							role="status"
							className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
							All tasks completed
						</p>
					)}
				</div>

				{/* Display project tasks when expanded */}
				<CollapsibleContent
					forceMount
					className="border-t data-[state=closed]:hidden">
					{/* Render the visible project tasks */}
					<ul
						aria-label={`${group.name} tasks`}
						className="divide-y divide-border">
						{visibleTasks.map((task) => (
							<TaskListItem
								key={task.id}
								task={task}
								now={now}
								onEdit={onEdit}
								onDelete={onDelete}
							/>
						))}
					</ul>

					{/* Display an empty filtered state */}
					{visibleTasks.length === 0 && (
						<p className="p-4 text-center text-sm text-muted-foreground">
							No tasks match the current filters.
						</p>
					)}
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
