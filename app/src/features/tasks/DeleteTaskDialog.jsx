import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogMedia,
	AlertDialogTitle,
	AlertDialogAction,
} from "@/components/ui/alert-dialog";

import { TrashIcon } from "@phosphor-icons/react";

import MutationFeedback from "@/components/MutationFeedback";

import { isApiError } from "@/lib/api/api-error";

import { useDeleteTask } from "./tasks-queries";

// Confirm task deletion before sending the API request.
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
				className="w-[calc(100%-2rem)] data-[size=default]:sm:max-w-md"
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={(event) => {
					if (isPending) {
						event.preventDefault();
					}
				}}>
				<AlertDialogHeader>
					{/* Visual indicator for a destructive action */}
					<AlertDialogMedia className="bg-destructive/10 text-destructive">
						<TrashIcon aria-hidden="true" />
					</AlertDialogMedia>

					<AlertDialogTitle className="font-semibold tracking-tight">
						Delete task?
					</AlertDialogTitle>

					<AlertDialogDescription className="wrap-break-word">
						Permanently delete{" "}
						<strong className="font-semibold text-foreground">
							{task?.title}
						</strong>
						? This action cannot be undone
					</AlertDialogDescription>
				</AlertDialogHeader>

				{/* Keep pending and error announcements outside busy controls. */}
				<MutationFeedback
					isPending={isPending}
					pendingMessage="Deleting task..."
					errorMessage={
						mutation.isError
							? isApiError(mutation.error)
								? mutation.error.message
								: "Could not delete the task. Try again."
							: ""
					}
					errorClassName="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Mark only the mutation controls as busy. */}
				<AlertDialogFooter aria-busy={isPending}>
					<AlertDialogCancel
						disabled={isPending}
						className="min-h-11">
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						variant="destructive"
						className="min-h-11"
						disabled={isPending || !task}
						onClick={confirm}>
						{isPending ? "Deleting..." : "Delete task"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
