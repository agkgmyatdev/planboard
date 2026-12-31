import { memo, useId } from "react";

import { CalendarBlankIcon, FolderSimpleIcon } from "@phosphor-icons/react";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

import MutationFeedback from "@/components/MutationFeedback";

import { cn } from "@/lib/utils";

import { getLocalDateInputValue } from "@/lib/date-utils";

import { focusFirstAvailable } from "@/lib/use-dialog-focus";

import { useUpdateTask } from "./tasks-queries";

import {
	formatDueDate,
	getOptionLabel,
	getTaskDueDateInfo,
} from "./task-utils";

import {
	PRIORITY_STYLES,
	PRIORITY_OPTIONS,
	STATUS_STYLES,
	STATUS_OPTIONS,
} from "./task-config";

import TaskActionsMenu from "./TaskActionsMenu";

// Semantic styles for deadline indicators.
const DUE_DATE_STYLES = {
	overdue: "border-transparent bg-task-overdue/10 text-task-overdue",

	today: "border-transparent bg-task-in-progress/10 text-task-in-progress",

	tomorrow: "border-transparent bg-task-todo/10 text-task-todo",

	upcoming: "border-transparent bg-task-todo/10 text-task-todo",
};

// Render an interactive task item.
function TaskListItem({
	task,
	now,
	projectName,
	projectColor,
	onEdit,
	rescheduleFocusRef,
	enableRescheduling = false,
	onDelete,
}) {
	// Create a mutation for updating the current task.
	const mutation = useUpdateTask();

	// Identify the current rescheduling mutation.
	const isRescheduling = Object.hasOwn(
		mutation.variables?.values ?? {},
		"dueDate",
	);

	// Generate an accessible checkbox ID.
	const checkboxId = useId();

	// Determine whether the task is completed.
	const isDone = task.status === "DONE";

	// Derive deadline information from the synchronized date.
	const dueDateInfo = getTaskDueDateInfo(task, now);

	// Identify overdue tasks for destructive styling.
	const overdue = dueDateInfo.type === "overdue";

	// Determine available quick rescheduling actions.
	const canMoveToToday = enableRescheduling && !isDone && overdue;

	const canMoveToTomorrow =
		enableRescheduling &&
		!isDone &&
		(overdue || dueDateInfo.type === "today");

	// Resolve readable status and priority labels.
	const statusLabel = getOptionLabel(STATUS_OPTIONS, task.status);

	const priorityLabel = getOptionLabel(PRIORITY_OPTIONS, task.priority);

	// Update task status when the checkbox changes.
	function handleCheckedChange(checked) {
		// Ignore invalid values and duplicate requests.
		if (
			typeof checked !== "boolean" ||
			mutation.isPending ||
			checked === isDone
		) {
			return;
		}

		// Complete the task or reopen it as Todo.
		const nextStatus = checked ? "DONE" : "TODO";

		// Send only the changed status to the API.
		mutation.mutate({
			id: task.id,

			values: {
				status: nextStatus,
			},
		});
	}

	// Reschedule an incomplete task to today or tomorrow.
	function handleReschedule(offset, opener) {
		// Prevent unsupported or duplicate updates.
		if (
			!enableRescheduling ||
			mutation.isPending ||
			isDone ||
			![0, 1].includes(offset)
		) {
			// Restore focus if the requested action is unavailable.
			focusFirstAvailable(opener, rescheduleFocusRef?.current);

			return;
		}

		// Resolve the current local calendar day.
		const currentDate = new Date();

		// Recheck the deadline before submitting the mutation.
		const deadline = getTaskDueDateInfo(task, currentDate);

		// Determine whether the selected destination is allowed.
		const canReschedule =
			deadline.type === "overdue" ||
			(deadline.type === "today" && offset === 1);

		// Reject outdated rescheduling actions.
		if (!canReschedule) {
			focusFirstAvailable(opener, rescheduleFocusRef?.current);

			return;
		}

		// Calculate the new local calendar deadline.
		const dueDate = getLocalDateInputValue(currentDate, offset);

		// Preserve keyboard focus before moving the task.
		focusFirstAvailable(rescheduleFocusRef?.current, opener);

		// Update only the task deadline.
		mutation.mutate({
			id: task.id,

			values: {
				dueDate,
			},
		});
	}

	return (
		<li className="flex min-w-0 flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted/40">
			<div className="flex min-w-0 items-start gap-3">
				{/* Controlled checkbox for task completion. */}
				<label
					htmlFor={checkboxId}
					className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
					<Checkbox
						id={checkboxId}
						checked={isDone}
						onCheckedChange={handleCheckedChange}
						disabled={mutation.isPending}
						aria-busy={mutation.isPending}
						aria-label={`Complete ${task.title}`}
						className="size-5 data-checked:border-task-done data-checked:bg-task-done data-checked:text-card dark:data-checked:bg-task-done"
					/>
				</label>

				{/* Main task information. */}
				<div className="min-w-0 flex-1 space-y-2 py-1">
					{/* Display the task title. */}
					<p
						className={cn(
							"wrap-break-word text-sm font-medium leading-relaxed",

							isDone && "text-muted-foreground line-through",
						)}>
						{task.title}
					</p>

					{/* Display a short description when available. */}
					{task.description && (
						<p className="line-clamp-2 wrap-break-word text-xs text-muted-foreground">
							{task.description}
						</p>
					)}

					{/* Display optional project information. */}
					{projectName && (
						<div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
							<FolderSimpleIcon
								weight="duotone"
								className="size-4 shrink-0"
								style={{
									color: projectColor,
								}}
								aria-hidden="true"
							/>

							<span className="min-w-0 wrap-break-word">
								{projectName}
							</span>
						</div>
					)}

					{/* Display responsive task metadata. */}
					<div className="flex flex-wrap items-center gap-2">
						{/* Display the task status. */}
						<Badge
							variant="outline"
							className={cn(
								"border-transparent",

								STATUS_STYLES[task.status],
							)}>
							{statusLabel}
						</Badge>

						{/* Display the task priority. */}
						<Badge
							variant="outline"
							className={cn(
								"border-transparent",

								PRIORITY_STYLES[task.priority],
							)}>
							{priorityLabel}
						</Badge>

						{/* Display the stored task deadline. */}
						<span
							className={cn(
								"flex items-center gap-1 text-xs",

								overdue
									? "text-task-overdue"
									: "text-muted-foreground",
							)}>
							<CalendarBlankIcon
								className="size-3.5 shrink-0"
								aria-hidden="true"
							/>

							{formatDueDate(task.dueDate)}
						</span>

						{/* Display smart deadline information. */}
						{dueDateInfo.daysUntilDue !== null && (
							<Badge
								variant="outline"
								className={cn(
									DUE_DATE_STYLES[dueDateInfo.type],
								)}>
								{dueDateInfo.label}
							</Badge>
						)}
					</div>
				</div>

				{/* Display reusable task management actions. */}
				<TaskActionsMenu
					taskTitle={task.title}
					isPending={mutation.isPending}
					enableRescheduling={enableRescheduling}
					canMoveToToday={canMoveToToday}
					canMoveToTomorrow={canMoveToTomorrow}
					onEdit={(opener) => onEdit(task, opener)}
					onReschedule={handleReschedule}
					onDelete={(opener) => onDelete(task, opener)}
				/>
			</div>

			{/* Keep mutation announcements outside the busy checkbox. */}
			<MutationFeedback
				isPending={mutation.isPending}
				pendingMessage={
					isRescheduling ? "Rescheduling task..." : "Updating task..."
				}
				errorMessage={
					mutation.isError
						? isRescheduling
							? "Could not reschedule task. Please try again."
							: "Could not update task status. Please try again."
						: ""
				}
				showPending
				statusClassName="pl-14 text-xs"
				errorClassName="pl-14 text-xs"
			/>
		</li>
	);
}

// Skip unnecessary renders when task props remain unchanged.
export default memo(TaskListItem);
