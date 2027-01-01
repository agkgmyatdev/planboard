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

// Display a compact, expandable project task group.
export default function TaskProjectGroup({
	group,
	visibleTasks = group.tasks,
	now,
	onEdit,
	onDelete,
}) {
	// Derive completion statistics from the full task group.
	const { totalTasks, completedTasks, percentage } = useMemo(
		() => getProjectTaskStats(group.tasks),
		[group.tasks],
	);

	// Determine whether every task has been completed.
	const isComplete = totalTasks > 0 && completedTasks === totalTasks;

	// Resolve the configured project color.
	const projectColor = getProjectColor(group.project?.color);

	// Determine how many tasks match the active filters.
	const visibleTaskCount = visibleTasks.length;

	const isFiltered = visibleTaskCount !== totalTasks;

	return (
		<Card
			size="sm"
			className="min-w-0 gap-0 rounded-lg border border-border bg-card py-0 shadow-none ring-0">
			{/* Keep project task groups expanded initially. */}
			<Collapsible defaultOpen>
				{/* Display the accessible project group heading. */}
				<h2 className="min-w-0">
					<CollapsibleTrigger asChild>
						<button
							type="button"
							className="group flex min-h-16 w-full min-w-0 items-center gap-2.5 p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
							{/* Display the configured project icon. */}
							<span
								className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted"
								style={{
									backgroundColor: projectColor
										? `${projectColor}20`
										: undefined,
								}}>
								<FolderSimpleIcon
									weight="duotone"
									className="size-5 text-muted-foreground"
									style={{
										color: projectColor,
									}}
									aria-hidden="true"
								/>
							</span>

							{/* Display project name and task count. */}
							<span className="min-w-0 flex-1 space-y-1">
								<span className="block wrap-break-word text-sm font-semibold tracking-tight sm:text-base">
									{group.name}
								</span>

								<span className="block text-xs text-muted-foreground">
									{isFiltered
										? `Showing ${visibleTaskCount} of ${totalTasks} tasks`
										: `${totalTasks} ${
												totalTasks === 1
													? "task"
													: "tasks"
											}`}
								</span>
							</span>

							{/* Preserve the existing expansion transition. */}
							<CaretDownIcon
								className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
								aria-hidden="true"
							/>
						</button>
					</CollapsibleTrigger>
				</h2>

				{/* Keep completion progress visible when collapsed. */}
				<div className="min-w-0 space-y-2 px-3 pb-3">
					{/* Display completion count and percentage. */}
					<div className="flex min-w-0 items-center justify-between gap-2">
						<p className="min-w-0 wrap-break-word text-xs text-muted-foreground">
							{completedTasks} of {totalTasks} tasks completed
						</p>

						<span
							className={cn(
								"shrink-0 text-sm font-semibold tabular-nums",

								isComplete && "text-task-done",
							)}>
							{percentage}%
						</span>
					</div>

					{/* Display completion progress for all project tasks. */}
					<Progress
						value={percentage}
						aria-label={`${group.name} completion progress`}
						aria-valuetext={`${completedTasks} of ${totalTasks} tasks completed`}
						className="h-1.5 w-full **:data-[slot=progress-indicator]:bg-task-done"
					/>

					{/* Display the fully completed project state. */}
					{isComplete && (
						<p
							role="status"
							className="inline-flex max-w-full rounded-md bg-task-done/10 px-2 py-1 text-xs font-medium text-task-done">
							All tasks completed
						</p>
					)}
				</div>

				{/* Preserve task components when the group is collapsed. */}
				<CollapsibleContent
					forceMount
					className="border-t border-border data-[state=closed]:hidden">
					{/* Display tasks matching the active filters. */}
					<ul
						aria-label={`${group.name} tasks`}
						className="min-w-0 divide-y divide-border">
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

					{/* Display an empty filtered group when necessary. */}
					{visibleTaskCount === 0 && (
						<p className="p-3 text-center text-sm text-muted-foreground">
							No tasks match the current filters.
						</p>
					)}
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
