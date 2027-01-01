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

// Manage the compact task dialog and its mutations.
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

	// Determine the current dialog mode.
	const isEdit = Boolean(task);

	// Track active create or update requests.
	const isPending = createMutation.isPending || updateMutation.isPending;

	// Select the correct mutation for the current mode.
	async function saveTask(values) {
		if (isEdit) {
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
				className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-4 shadow-lg ring-0 sm:max-w-lg sm:p-5"
				showCloseButton={!isPending}
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={preventPendingDismissal}
				onInteractOutside={preventPendingDismissal}>
				{/* Display the compact dialog heading. */}
				<DialogHeader className="min-w-0 gap-1.5 pr-8">
					<DialogTitle className="wrap-break-word text-lg font-semibold leading-tight tracking-tight">
						{isEdit ? "Edit task" : "New task"}
					</DialogTitle>

					<DialogDescription className="text-sm leading-relaxed">
						{isEdit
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
