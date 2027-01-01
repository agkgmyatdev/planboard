import { FolderSimpleIcon } from "@phosphor-icons/react";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

import MutationFeedback from "@/components/MutationFeedback";

import { cn } from "@/lib/utils";

import { getProjectColor } from "@/features/projects/project-colors";
import { useUpdateTask } from "@/features/tasks/tasks-queries";
import { getOptionLabel } from "@/features/tasks/task-utils";

import {
	PRIORITY_STYLES,
	PRIORITY_OPTIONS,
} from "@/features/tasks/task-config";

// Display an interactive dashboard deadline task.
export default function DashboardDeadlineTaskItem({ task, project, deadline }) {
	// Create a mutation for completing the task.
	const mutation = useUpdateTask();

	// Determine whether the task is completed.
	const isDone = task.status === "DONE";

	// Resolve the associated project name.
	const projectName =
		project?.name ??
		(task.projectId ? "Project unavailable" : "No project");

	// Resolve the readable priority label.
	const priorityLabel = getOptionLabel(PRIORITY_OPTIONS, task.priority);

	// Resolve the configured project color.
	const projectColor = getProjectColor(project?.color);

	// Complete the task when the checkbox is selected.
	function handleCheckedChange(checked) {
		// Prevent invalid and duplicate requests.
		if (checked !== true || mutation.isPending || isDone) {
			return;
		}

		// Update only the task status.
		mutation.mutate({
			id: task.id,
			values: {
				status: "DONE",
			},
		});
	}

	return (
		<li className="flex min-w-0 items-start gap-2.5 py-2.5">
			{/* Display the task completion checkbox. */}
			<Checkbox
				checked={isDone}
				onCheckedChange={handleCheckedChange}
				disabled={mutation.isPending}
				aria-busy={mutation.isPending}
				aria-label={`Complete ${task.title}`}
				className="mt-0.5 size-5 shadow-none data-checked:border-task-done data-checked:bg-task-done data-checked:text-card dark:data-checked:bg-task-done"
			/>

			{/* Display compact task information. */}
			<div className="min-w-0 flex-1 space-y-1.5">
				{/* Display the task title. */}
				<p className="wrap-break-word text-sm font-medium leading-relaxed">
					{task.title}
				</p>

				{/* Display project and priority information. */}
				<div className="flex min-w-0 flex-wrap items-center gap-1.5">
					{/* Display the associated project. */}
					<span className="flex min-w-0 max-w-full items-center gap-1.5 text-xs text-muted-foreground">
						<FolderSimpleIcon
							weight="duotone"
							color={projectColor}
							className="size-4 shrink-0"
							aria-hidden="true"
						/>

						<span className="min-w-0 wrap-break-word">
							{projectName}
						</span>
					</span>

					{/* Display the task priority. */}
					<Badge
						variant="outline"
						className={cn(
							"rounded-md border-transparent",
							PRIORITY_STYLES[task.priority],
						)}>
						{priorityLabel}
					</Badge>
				</div>

				{/* Display the calculated deadline information. */}
				<p
					className={cn(
						"text-xs font-medium",

						deadline.type === "overdue"
							? "text-task-overdue"
							: deadline.type === "today"
								? "text-task-in-progress"
								: "text-task-todo",
					)}>
					{deadline.label}
				</p>

				{/* Preserve mutation loading and error announcements. */}
				<MutationFeedback
					isPending={mutation.isPending}
					pendingMessage="Completing task..."
					errorMessage={
						mutation.isError
							? "Could not complete task. Please try again."
							: ""
					}
					showPending
					statusClassName="text-xs"
					errorClassName="text-xs"
				/>
			</div>
		</li>
	);
}
