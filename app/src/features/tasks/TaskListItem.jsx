import {
	CalendarBlankIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useUpdateTask } from "./tasks-queries";
import { useId, useRef } from "react";
import { formatDueDate, getOptionLabel, isTaskOverdue } from "./task-utils";
import {
	PRIORITY_BADGE,
	PRIORITY_OPTIONS,
	STATUS_OPTIONS,
} from "./task-constants";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

// Semantic colors for task status badges
const STATUS_STYLES = {
	TODO: "bg-muted text-muted-foreground",
	IN_PROGRESS: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	DONE: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
};

// Render an interactive task item inside a project group
export default function TaskListItem({ task, onEdit, onDelete }) {
	// Create a mutation for updating the current task
	const mutation = useUpdateTask();

	// Generate an accessible checkbox ID
	const checkboxId = useId();

	// Store an action until the dropdown closes
	const pendingAction = useRef(null);

	// Determine completion and overdue conditions
	const isDone = task.status === "DONE";
	const overdue = isTaskOverdue(task);

	// Resolve human-readable task labels
	const statusLabel = getOptionLabel(STATUS_OPTIONS, task.status);
	const priorityLabel = getOptionLabel(PRIORITY_OPTIONS, task.priority);

	// Update task status when the checkbox changes
	function handleCheckedChange(checked) {
		// Ignore invalid values and duplicate requests
		if (
			typeof checked !== "boolean" ||
			mutation.isPending ||
			checked === isDone
		) {
			return;
		}

		// Complete the task or reopen it as Todo
		const nextStatus = checked ? "DONE" : "TODO";

		// Send only the changed status to the API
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
            className="flex min-w-0 flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted/40"
        >
            <div className="flex min-w-0 items-start gap-3">
                {/* Controlled checkbox for task completion */}
                <label
                    htmlFor={checkboxId}
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
                >
                    <Checkbox
                        id={checkboxId}
                        checked={isDone}
                        onCheckedChange={handleCheckedChange}
                        disabled={mutation.isPending}
                        aria-label={`Complete ${task.title}`}
                        className="size-5 data-[state=checked]:border-emerald-600 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white"
                    />
                </label>

                {/* Main task information */}
                <div className="min-w-0 flex-1 space-y-2 py-1">
                    {/* Task title */}
                    <p
                        className={cn(
                            "wrap-break-word text-sm font-medium leading-relaxed",
                            isDone &&
                                "text-muted-foreground line-through",
                        )}
                    >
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
                            )}
                        >
                            {statusLabel}
                        </Badge>

                        {/* Task priority */}
                        <Badge
                            variant={
                                PRIORITY_BADGE[task.priority] ??
                                "outline"
                            }
                        >
                            {priorityLabel}
                        </Badge>

                        {/* Display the task deadline */}
                        <span
                            className={cn(
                                "flex items-center gap-1 text-xs",
                                overdue
                                    ? "text-destructive"
                                    : "text-muted-foreground",
                            )}
                        >
                            <CalendarBlankIcon
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                            />

                            {formatDueDate(task.dueDate)}
                        </span>

                        {/* Highlight incomplete overdue tasks */}
                        {overdue && (
                            <Badge variant="destructive">
                                Overdue
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Task edit and delete actions */}
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-11 shrink-0"
                            disabled={mutation.isPending}
                            aria-label={`Actions for ${task.title}`}
                        >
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
                            const action = pendingAction.current;

                            pendingAction.current = null;

                            if (action) {
                                event.preventDefault();
                                action();
                            }
                        }}
                    >
                        {/* Open the existing edit dialog */}
                        <DropdownMenuItem
                            onSelect={() => {
                                pendingAction.current =
                                    () => onEdit(task);
                            }}
                        >
                            <PencilSimpleIcon aria-hidden="true" />
                            Edit task
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {/* Open the delete confirmation dialog */}
                        <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => {
                                pendingAction.current =
                                    () => onDelete(task);
                            }}
                        >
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
                    className="pl-14 text-xs text-muted-foreground"
                >
                    Updating task...
                </p>
            )}

            {/* Preserve the previous status when an update fails */}
            {mutation.isError && (
                <p
                    role="alert"
                    className="pl-14 text-xs text-destructive"
                >
                    Could not update task status. Please try again.
                </p>
            )}
        </li>
    );
}

