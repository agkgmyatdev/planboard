import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import ResourceStatus from "@/components/ResourceStatus";

import { useCreateTask, useUpdateTask } from "./tasks-queries";

import TaskForm from "./TaskForm";

// Manage the task dialog and its mutations.
export default function TaskFormDialog({
	open,
	onOpenChange,
	task,
	defaultToToday = false,
	onCloseAutoFocus,
}) {
	// Initialize task mutations.
	const createMutation = useCreateTask();

	const updateMutation = useUpdateTask();

	// Track the active mutation.
	const isPending = createMutation.isPending || updateMutation.isPending;

	// Select the correct mutation for create or edit mode.
	async function saveTask(values) {
		if (task) {
			return updateMutation.mutateAsync({
				id: task.id,
				values,
			});
		}

		return createMutation.mutateAsync(values);
	}

	// Prevent accidental dismissal while saving.
	function handleOpenChange(nextOpen) {
		if (!nextOpen && isPending) return;

		onOpenChange(nextOpen);
	}

	// Prevent keyboard and outside dismissal while saving.
	function preventPendingDismissal(event) {
		if (isPending) {
			event.preventDefault();
		}
	}

	return (
		<Dialog
			open={open}
			onOpenChange={handleOpenChange}>
			<DialogContent
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-lg"
				showCloseButton={!isPending}
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={preventPendingDismissal}
				onInteractOutside={preventPendingDismissal}>
				{/* Dialog heading. */}
				<DialogHeader className="pr-8">
					<DialogTitle className="text-xl font-semibold tracking-tight">
						{task ? "Edit task" : "New task"}
					</DialogTitle>

					<DialogDescription>
						{task
							? "Update your task details."
							: "Add a new task to your workspace."}
					</DialogDescription>
				</DialogHeader>

				{/* Announce saving outside the busy form. */}
				<ResourceStatus message={isPending ? "Saving task..." : ""} />

				{/* Mount a fresh form whenever the dialog opens. */}
				{open && (
					<TaskForm
						key={task?.id ?? "new"}
						task={task}
						defaultToToday={defaultToToday}
						onSave={saveTask}
						onDone={() => onOpenChange(false)}
						isPending={isPending}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}
