import { TrashIcon } from "@phosphor-icons/react";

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

// Confirm permanent project deletion.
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
				className="gap-4 rounded-lg border border-border bg-popover p-4 shadow-lg ring-0 sm:max-w-md sm:p-5"
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={(event) => {
					if (isPending) {
						event.preventDefault();
					}
				}}>
				{/* Display the destructive action heading. */}
				<AlertDialogHeader className="flex min-w-0 flex-col items-start gap-2 text-left">
					{/* Display a semantic destructive action icon. */}
					<div
						aria-hidden="true"
						className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
						<TrashIcon className="size-5" />
					</div>

					<AlertDialogTitle className="wrap-anywhere text-lg font-semibold tracking-tight">
						Delete {project?.name}?
					</AlertDialogTitle>

					<AlertDialogDescription className="text-left text-sm leading-relaxed text-muted-foreground">
						This project and its associated tasks will be
						permanently deleted. This action cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>

				{/* Keep mutation announcements outside busy controls. */}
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
					errorClassName="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Display responsive deletion controls. */}
				<AlertDialogFooter
					aria-busy={isPending}
					className="border-t border-border pt-3">
					<AlertDialogCancel
						disabled={isPending}
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none">
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						variant="destructive"
						disabled={isPending || !project}
						onClick={confirm}
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none">
						{isPending ? "Deleting..." : "Delete"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
