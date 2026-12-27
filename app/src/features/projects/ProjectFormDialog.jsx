import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import ResourceStatus from "@/components/ResourceStatus";

import { useCreateProject, useUpdateProject } from "./projects-queries";

import ProjectForm from "./ProjectForm";

// Manage the project dialog and its mutations.
export default function ProjectFormDialog({
	open,
	onOpenChange,
	project,
	onCloseAutoFocus,
}) {
	// Initialize project mutations.
	const createMutation = useCreateProject();

	const updateMutation = useUpdateProject();

	// Track active create or update requests.
	const isPending = createMutation.isPending || updateMutation.isPending;

	// Select the correct mutation and return its promise.
	async function saveProject(values) {
		if (project) {
			return updateMutation.mutateAsync({
				id: project.id,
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
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-md"
				showCloseButton={!isPending}
				onCloseAutoFocus={onCloseAutoFocus}
				onEscapeKeyDown={preventPendingDismissal}
				onInteractOutside={preventPendingDismissal}>
				{/* Dialog heading */}
				<DialogHeader className="pr-8">
					<DialogTitle className="text-xl font-semibold tracking-tight">
						{project ? "Edit project" : "New project"}
					</DialogTitle>

					<DialogDescription>
						{project
							? "Update your project details."
							: "Organize related tasks in one place."}
					</DialogDescription>
				</DialogHeader>

				{/* Announce saving outside the busy form. */}
				<ResourceStatus
					message={isPending ? "Saving project..." : ""}
				/>

				{/* Mount a fresh form each time the dialog opens */}
				{open && (
					<ProjectForm
						key={project?.id ?? "new"}
						project={project}
						onSave={saveProject}
						onDone={() => onOpenChange(false)}
						isPending={isPending}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}
