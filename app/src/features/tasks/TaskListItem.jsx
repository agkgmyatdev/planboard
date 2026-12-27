import { memo, useId, useRef } from "react";

import {
	CalendarBlankIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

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

// Semantic styles for deadline indicators.
const DUE_DATE_STYLES = {
	overdue: "border-transparent bg-task-overdue/10 text-task-overdue",
	today: "border-transparent bg-task-in-progress/10 text-task-in-progress",
	tomorrow: "border-transparent bg-task-todo/10 text-task-todo",
	upcoming: "border-transparent bg-task-todo/10 text-task-todo",
};

// Render an interactive task item inside a project group.
function TaskListItem({ task, now, onEdit, onDelete }) {
	// Create a mutation for updating the current task.
	const mutation = useUpdateTask();

	// Generate an accessible checkbox ID.
	const checkboxId = useId();

	// Preserve the action button for dialog focus restoration.
	const actionsRef = useRef(null);

	// Store an action until the dropdown closes.
	const pendingAction = useRef(null);

	// Determine whether the task is completed.
	const isDone = task.status === "DONE";

	// Derive deadline information from the synchronized date.
	const dueDateInfo = getTaskDueDateInfo(task, now);

	// Identify overdue tasks for destructive styling.
	const overdue = dueDateInfo.type === "overdue";

	// Resolve human-readable task labels.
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

	return (
		<li
			aria-busy={mutation.isPending}
			className="flex min-w-0 flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted/40">
			<div className="flex min-w-0 items-start gap-3">
				{/* Controlled checkbox for task completion */}
				<label
					htmlFor={checkboxId}
					className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
					<Checkbox
						id={checkboxId}
						checked={isDone}
						onCheckedChange={handleCheckedChange}
						disabled={mutation.isPending}
						aria-label={`Complete ${task.title}`}
						className="size-5 data-checked:border-task-done data-checked:bg-task-done data-checked:text-card dark:data-checked:bg-task-done"
					/>
				</label>

				{/* Main task information */}
				<div className="min-w-0 flex-1 space-y-2 py-1">
					{/* Task title */}
					<p
						className={cn(
							"wrap-break-word text-sm font-medium leading-relaxed",
							isDone && "text-muted-foreground line-through",
						)}>
						{task.title}
					</p>

					{/* Display a short description when available */}
					{task.description && (
						<p className="line-clamp-2 wrap-break-word text-xs text-muted-foreground">
							{task.description}
						</p>
					)}

					{/* Responsive task metadata */}
					<div className="flex flex-wrap items-center gap-2">
						{/* Task status */}
						<Badge
							variant="outline"
							className={cn(
								"border-transparent",
								STATUS_STYLES[task.status],
							)}>
							{statusLabel}
						</Badge>

						{/* Task priority */}
						<Badge
							variant="outline"
							className={cn(
								"border-transparent",
								PRIORITY_STYLES[task.priority],
							)}>
							{priorityLabel}
						</Badge>

						{/* Display the task deadline */}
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

						{/* Display smart deadline information */}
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

				{/* Task edit and delete actions */}
				<DropdownMenu modal={false}>
					<DropdownMenuTrigger asChild>
						<Button
							ref={actionsRef}
							type="button"
							variant="ghost"
							size="icon"
							className="size-11 shrink-0"
							disabled={mutation.isPending}
							aria-label={`Actions for ${task.title}`}>
							<DotsThreeIcon
								weight="bold"
								aria-hidden="true"
							/>
						</Button>
					</DropdownMenuTrigger>

					<DropdownMenuContent
						align="end"
						className="w-40"
						onCloseAutoFocus={(event) => {
							// Read and clear the selected action.
							const action = pendingAction.current;

							pendingAction.current = null;

							// Transfer focus to the requested dialog.
							if (action) {
								event.preventDefault();

								action();
							}
						}}>
						{/* Open the existing edit dialog */}
						<DropdownMenuItem
							onSelect={() => {
								pendingAction.current = () =>
									onEdit(task, actionsRef.current);
							}}>
							<PencilSimpleIcon aria-hidden="true" />
							Edit task
						</DropdownMenuItem>

						<DropdownMenuSeparator />

						{/* Open the delete confirmation dialog */}
						<DropdownMenuItem
							variant="destructive"
							onSelect={() => {
								pendingAction.current = () =>
									onDelete(task, actionsRef.current);
							}}>
							<TrashIcon aria-hidden="true" />
							Delete task
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Inform the user while the status is being saved */}
			{mutation.isPending && (
				<p
					role="status"
					className="pl-14 text-xs text-muted-foreground">
					Updating task...
				</p>
			)}

			{/* Preserve the previous status when an update fails */}
			{mutation.isError && (
				<p
					role="alert"
					className="pl-14 text-xs text-destructive">
					Could not update task status. Please try again.
				</p>
			)}
		</li>
	);
}

// Skip unnecessary renders when task props remain unchanged.
export default memo(TaskListItem);
