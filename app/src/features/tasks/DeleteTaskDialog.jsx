import { TrashIcon } from "@phosphor-icons/react";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import MutationFeedback from "@/components/MutationFeedback";

import { getApiErrorMessage } from "@/lib/api/api-error";

import { useDeleteTask } from "./tasks-queries";

// Confirm permanent task deletion.
export default function DeleteTaskDialog({ task, onClose, onCloseAutoFocus }) {
	// Initialize the task deletion mutation.
	const mutation = useDeleteTask();

	// Track the active deletion request.
	const isPending = mutation.isPending;

	// Clear mutation state before closing the dialog.
	function close() {
		mutation.reset();

		onClose();
	}

	// Prevent dismissal while deletion is in progress.
	function handleOpenChange(nextOpen) {
		if (!nextOpen && !isPending) {
			close();
		}
	}

	// Delete only after explicit confirmation.
	function confirm(event) {
		event.preventDefault();

		// Reject missing tasks and overlapping requests.
		if (!task || isPending) return;

		mutation.mutate(task.id, {
			onSuccess: close,
		});
	}

	return (
		<AlertDialog
			open={Boolean(task)}
			onOpenChange={handleOpenChange}>
			<AlertDialogContent
				className="grid-cols-1 gap-4 rounded-lg border border-border bg-popover p-4 shadow-lg ring-0 data-[size=default]:sm:max-w-md sm:p-5"
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={(event) => {
					if (isPending) {
						event.preventDefault();
					}
				}}>
				{/* Display the destructive action heading. */}
				<AlertDialogHeader className="flex min-w-0 flex-col items-start gap-2 text-left">
					{/* Display a compact destructive action icon. */}
					<div
						aria-hidden="true"
						className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
						<TrashIcon className="size-5" />
					</div>

					{/* Display the confirmation heading. */}
					<AlertDialogTitle className="wrap-anywhere text-lg font-semibold tracking-tight">
						Delete task?
					</AlertDialogTitle>

					{/* Identify the task before permanent deletion. */}
					<AlertDialogDescription className="wrap-anywhere text-left text-sm leading-relaxed text-muted-foreground">
						Permanently delete{" "}
						<strong className="font-semibold text-foreground">
							{task?.title}
						</strong>
						? This action cannot be undone
					</AlertDialogDescription>
				</AlertDialogHeader>

				{/* Keep mutation announcements outside busy controls. */}
				<MutationFeedback
					isPending={isPending}
					pendingMessage="Deleting task..."
					errorMessage={
						mutation.isError
							? getApiErrorMessage(
									mutation.error,
									"Could not delete the task. Try again.",
								)
							: ""
					}
					errorClassName="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Display responsive deletion controls. */}
				<AlertDialogFooter
					aria-busy={isPending}
					className="border-t border-border pt-3">
					{/* Cancel without changing task data. */}
					<AlertDialogCancel
						disabled={isPending}
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none">
						Cancel
					</AlertDialogCancel>

					{/* Confirm permanent task deletion. */}
					<AlertDialogAction
						variant="destructive"
						disabled={isPending || !task}
						onClick={confirm}
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none">
						{isPending ? "Deleting..." : "Delete task"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
