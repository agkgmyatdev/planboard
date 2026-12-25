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

import { getApiErrorMessage } from "@/lib/api/api-error";
import { useDeleteProject } from "./projects-queries";

// Confirm project deletion.
export default function DeleteProjectDialog({ project, onClose }) {
	const mutation = useDeleteProject();

	// Clear mutation state before closing.
	function close() {
		mutation.reset();
		onClose();
	}

	// Keep the dialog open until the server responds.
	function confirm(event) {
		event.preventDefault();

		mutation.mutate(project.id, {
			onSuccess: close,
		});
	}

	return (
		<AlertDialog
			open={Boolean(project)}
			onOpenChange={(open) => !open && close()}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete {project?.name}?</AlertDialogTitle>

					<AlertDialogDescription>
						This project and its associated tasks will be
						permanently deleted. This action cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>

				{/* Never expose arbitrary dependency errors */}
				{mutation.isError ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{getApiErrorMessage(
							mutation.error,
							"Could not delete the project. Try again.",
						)}
					</p>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel disabled={mutation.isPending}>
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						variant="destructive"
						disabled={mutation.isPending}
						onClick={confirm}>
						{mutation.isPending ? "Deleting..." : "Delete"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
