import { memo, useId } from "react";

import { FolderSimpleIcon } from "@phosphor-icons/react";

import { Checkbox } from "@/components/ui/checkbox";

import MutationFeedback from "@/components/MutationFeedback";

import { cn } from "@/lib/utils";

import { getLocalDateInputValue } from "@/lib/date-utils";

import { focusFirstAvailable } from "@/lib/use-dialog-focus";

import { useUpdateTask } from "./tasks-queries";

import { getTaskDueDateInfo } from "./task-utils";

import TaskActionsMenu from "./TaskActionsMenu";
import TaskMetadata from "./TaskMetadata";

// Render a compact, interactive task list item.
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

	// Determine whether the task has been completed.
	const isDone = task.status === "DONE";

	// Derive deadline information from the synchronized date.
	const dueDateInfo = getTaskDueDateInfo(task, now);

	// Identify overdue tasks.
	const overdue = dueDateInfo.type === "overdue";

	// Determine available quick rescheduling actions.
	const canMoveToToday = enableRescheduling && !isDone && overdue;

	const canMoveToTomorrow =
		enableRescheduling &&
		!isDone &&
		(overdue || dueDateInfo.type === "today");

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
			// Restore focus when the action is unavailable.
			focusFirstAvailable(opener, rescheduleFocusRef?.current);

			return;
		}

		// Resolve the current local calendar day.
		const currentDate = new Date();

		// Recheck the deadline before submitting the mutation.
		const deadline = getTaskDueDateInfo(task, currentDate);

		// Determine whether the destination remains allowed.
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
		<li className="@container/task-row flex min-w-0 flex-col gap-1 px-3 py-2 transition-colors hover:bg-muted/40">
			{/* Display the responsive task row. */}
			<div className="flex min-w-0 items-start gap-2 @3xl/task-row:items-center">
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

				{/* Display task information and metadata. */}
				<div className="grid min-w-0 flex-1 grid-cols-1 gap-2 py-1 @3xl/task-row:grid-cols-2 @3xl/task-row:items-center @3xl/task-row:gap-4">
					{/* Display the primary task information. */}
					<div className="min-w-0 space-y-1">
						{/* Display the task title. */}
						<p
							className={cn(
								"wrap-break-word text-sm font-medium leading-relaxed",

								isDone && "text-muted-foreground line-through",
							)}>
							{task.title}
						</p>

						{/* Display a short task description. */}
						{task.description && (
							<p className="line-clamp-2 wrap-break-word text-xs leading-relaxed text-muted-foreground">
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
					</div>

					{/* Display reusable task metadata. */}
					<TaskMetadata
						task={task}
						dueDateInfo={dueDateInfo}
					/>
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

			{/* Keep mutation announcements outside busy controls. */}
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
				statusClassName="pl-13 text-xs"
				errorClassName="pl-13 text-xs"
			/>
		</li>
	);
}

// Skip unnecessary renders when task props remain unchanged.
export default memo(TaskListItem);
