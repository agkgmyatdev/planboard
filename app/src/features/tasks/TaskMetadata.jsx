import {
	CalendarBlankIcon,
	CheckCircleIcon,
	ClockIcon,
	FileTextIcon,
	FlagIcon,
	WarningCircleIcon,
} from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

import { formatDueDate, toDateInputValue, getOptionLabel } from "./task-utils";

import {
	STATUS_OPTIONS,
	STATUS_STYLES,
	PRIORITY_OPTIONS,
	PRIORITY_STYLES,
} from "./task-config";

// Match task status icons with the overview statistics.
const STATUS_ICONS = {
	TODO: FileTextIcon,
	IN_PROGRESS: ClockIcon,
	DONE: CheckCircleIcon,
};

// Define semantic deadline indicator colors.
const DUE_DATE_STYLES = {
	overdue: "bg-task-overdue/10 text-task-overdue",
	today: "bg-task-in-progress/10 text-task-in-progress",
	tomorrow: "bg-task-todo/10 text-task-todo",
	upcoming: "bg-task-todo/10 text-task-todo",
};

// Share consistent badge dimensions.
const BADGE_CLASS_NAME =
	"h-auto min-h-5 max-w-full rounded-md border-transparent whitespace-normal";

// Display task status, priority and deadline information.
export default function TaskMetadata({ task, dueDateInfo }) {
	// Resolve readable task metadata labels.
	const statusLabel = getOptionLabel(STATUS_OPTIONS, task.status);

	const priorityLabel = getOptionLabel(PRIORITY_OPTIONS, task.priority);

	// Resolve the matching status icon.
	const StatusIcon = STATUS_ICONS[task.status] ?? FileTextIcon;

	// Preserve the stored calendar deadline.
	const dateValue = toDateInputValue(task.dueDate);

	const dateLabel = formatDueDate(task.dueDate);

	// Identify overdue tasks for semantic styling.
	const overdue = dueDateInfo.type === "overdue";

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-1.5 @3xl/task-row:justify-end">
			{/* Display the current task status. */}
			<Badge
				variant="outline"
				className={cn(BADGE_CLASS_NAME, STATUS_STYLES[task.status])}>
				<StatusIcon
					weight="duotone"
					className="shrink-0"
					aria-hidden="true"
				/>

				{statusLabel}
			</Badge>

			{/* Display the current task priority. */}
			<Badge
				variant="outline"
				className={cn(
					BADGE_CLASS_NAME,
					PRIORITY_STYLES[task.priority],
				)}>
				<FlagIcon
					weight="duotone"
					className="shrink-0"
					aria-hidden="true"
				/>

				{priorityLabel}
			</Badge>

			{/* Display the original calendar deadline. */}
			<span
				className={cn(
					"flex min-w-0 items-center gap-1 text-xs",

					overdue ? "text-task-overdue" : "text-muted-foreground",
				)}>
				<CalendarBlankIcon
					className="size-3.5 shrink-0"
					aria-hidden="true"
				/>

				{dateValue ? (
					<time
						dateTime={dateValue}
						className="min-w-0 wrap-break-word">
						{dateLabel}
					</time>
				) : (
					<span className="min-w-0 wrap-break-word">{dateLabel}</span>
				)}
			</span>

			{/* Hide deadline warnings for completed and undated tasks. */}
			{dueDateInfo.daysUntilDue !== null && (
				<Badge
					variant="outline"
					className={cn(
						BADGE_CLASS_NAME,
						DUE_DATE_STYLES[dueDateInfo.type],
					)}>
					{overdue && (
						<WarningCircleIcon
							weight="duotone"
							className="shrink-0"
							aria-hidden="true"
						/>
					)}

					{dueDateInfo.label}
				</Badge>
			)}
		</div>
	);
}
