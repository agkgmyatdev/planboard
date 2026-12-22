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
import { useDeleteProject } from "./projects-queries";
import { buttonVariants } from "@/components/ui/button";

// project is the one being deleted, or null when the dialog is closed
export default function DeleteProjectDialog({ project, onClose }) {
	const mutation = useDeleteProject();

	function close() {
		mutation.reset();
		onClose();
	}

	function confirm(event) {
		// Keep the dialog open until the server answers
		event.preventDefault();
		mutation.mutate(project.id, { onSuccess: close });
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

				{mutation.isError ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{mutation.error.message}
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
