import { cn } from "@/lib/utils";
import { formatDueDate, getOptionLabel, isTaskOverdue } from "./task-utils";
import {
    PRIORITY_STYLES,
	PRIORITY_OPTIONS,
	STATUS_STYLES,
	STATUS_OPTIONS,
} from "./task-constants";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    CalendarBlankIcon,
    FolderSimpleIcon,
    PencilSimpleIcon,
    TrashIcon,
} from "@phosphor-icons/react";

// Semantic colors for task status badges
const STATUS_STYLES = {
	TODO: "bg-muted text-muted-foreground",
	IN_PROGRESS: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	DONE: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
};

// Semantic colors for task status badges
export default function TaskCard({ task, project, onEdit, onDelete }) {
	// Convert API enum values into readable labels
	const statusLabel = getOptionLabel(STATUS_OPTIONS, task.status);
	const priorityLabel = getOptionLabel(PRIORITY_OPTIONS, task.priority);
	const overdue = isTaskOverdue(task);

	// Distinguish unassigned tasks from unavailable projects
	const projectName =
		project?.name ??
		(task.projectId ? "Project unavailable" : "No project");

	return (
		<article className="flex min-w-0 flex-col gap-4  rounded-xl border bg-card p-4 text-card-foreground shadow-xs transition-colors hover:border-muted-foreground/40">
			{/* Task status and priority */}
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Badge
					variant="outline"
					className={cn(
						"border-transparent px-2.5 py-1",
						STATUS_STYLES[task.status],
					)}>
					{statusLabel}
				</Badge>

				<Badge
					variant="outline"
					className={cn(
						"border-transparent",
						PRIORITY_STYLES[task.priority],
					)}>
					{priorityLabel}
				</Badge>
			</div>

			{/* Main task content */}
			<div className="min-w-0 space-y-2">
				<h3 className="wrap-break-word text-base font-semibold leading-snug tracking-tight">
					{task.title}
				</h3>
				{task.description ? (
					<p className="line-clamp-2 wrap-break-word text-sm leading-relaxed text-muted-foreground">
						{task.description}
					</p>
				) : null}
			</div>

			{/* Due date with overdue styling */}
			<div className="flex flex-wrap items-center gap-2">
				<div
					className={cn(
						"flex items-center gap-1.5 text-xs",
						overdue ? "text-task-overdue" : "text-muted-foreground",
					)}>
					<CalendarBlankIcon
						aria-hidden="true"
						className="size-4 shrink-0"
					/>
					<span>{formatDueDate(task.dueDate)}</span>
				</div>
				{overdue && (
					<Badge
						variant="outline"
						className="border-transparent bg-task-overdue/10 text-task-overdue">
						Overdue
					</Badge>
				)}
			</div>

			{/* Project information and task actions */}
			<div className="mt-auto flex items-center justify-between gap-2 border-t pt-3">
				<div className="flex min-w-0  flex-1 items-center gap-1.5 text-muted-foreground">
					<FolderSimpleIcon
						className="size-4 shrink-0"
						style={{ color: project?.color || undefined }}
						aria-hidden="true"
					/>
					<span className="truncate text-xs font-medium">
						{projectName}
					</span>
				</div>

				<div className="flex shrink-0 items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="size-11"
						aria-label={`Edit ${task.title}`}
						onClick={() => onEdit(task)}>
						<PencilSimpleIcon aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="size-11 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
						aria-label={`Delete ${task.title}`}
						onClick={() => onDelete(task)}>
						<TrashIcon aria-hidden="true" />
					</Button>
				</div>
			</div>
		</article>
	);
}
