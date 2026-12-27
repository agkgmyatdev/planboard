import {
	AlertDialog,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import MutationFeedback from "@/components/MutationFeedback";

import { getApiErrorMessage } from "@/lib/api/api-error";

import { useDeleteProject } from "./projects-queries";

// Confirm project deletion.
export default function DeleteProjectDialog({
	project,
	onClose,
	onCloseAutoFocus,
}) {
	// Initialize the project deletion mutation.
	const mutation = useDeleteProject();

	// Track the active deletion request.
	const isPending = mutation.isPending;

	// Clear mutation state before closing.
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

	// Keep the dialog open until the server responds.
	function confirm(event) {
		event.preventDefault();

		// Reject missing projects and overlapping requests.
		if (!project || isPending) return;

		mutation.mutate(project.id, {
			onSuccess: close,
		});
	}

	return (
		<AlertDialog
			open={Boolean(project)}
			onOpenChange={handleOpenChange}>
			<AlertDialogContent
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={(event) => {
					if (isPending) {
						event.preventDefault();
					}
				}}>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete {project?.name}?</AlertDialogTitle>

					<AlertDialogDescription>
						This project and its associated tasks will be
						permanently deleted. This action cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>

				{/* Keep pending and error announcements outside busy controls. */}
				<MutationFeedback
					isPending={isPending}
					pendingMessage="Deleting project..."
					errorMessage={
						mutation.isError
							? getApiErrorMessage(
									mutation.error,
									"Could not delete the project. Try again.",
								)
							: ""
					}
				/>

				{/* Mark only the mutation controls as busy. */}
				<AlertDialogFooter aria-busy={isPending}>
					<AlertDialogCancel disabled={isPending}>
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						variant="destructive"
						disabled={isPending || !project}
						onClick={confirm}>
						{isPending ? "Deleting..." : "Delete"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
