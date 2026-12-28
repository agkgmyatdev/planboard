import { useEffect, useRef, useState } from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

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

	const successMessageRef = useRef(null);
	const announcementTimerRef = useRef(null);
	const [announcement, setAnnouncement] = useState("");

	useEffect(() => () => clearTimeout(announcementTimerRef.current), []);

	// Track active create or update requests.
	const isPending = createMutation.isPending || updateMutation.isPending;

	// Select the correct mutation and return its promise.
	async function saveProject(values) {
		clearTimeout(announcementTimerRef.current);
		setAnnouncement("");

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

	function handleSaved() {
		successMessageRef.current = project
			? "Project updated successfully"
			: "Project created successfully";
		onOpenChange(false);
	}

	function handleCloseAutoFocus(event) {
		onCloseAutoFocus?.(event);

		// The page live region is available again after the modal closes.
		const message = successMessageRef.current;
		successMessageRef.current = null;
		if (message) {
			// Let focus restoration and the refreshed list settle before speaking.
			announcementTimerRef.current = setTimeout(() => {
				setAnnouncement(message);
			}, 300);
		}
	}

	return (
		<>
			<div
				data-slot="project-save-result"
				aria-live="polite"
				aria-atomic="true"
				className={
					announcement
						? "rounded-lg border bg-card px-4 py-3 text-sm text-card-foreground"
						: "sr-only"
				}>
				{announcement}
			</div>

			<Dialog
				open={open}
				onOpenChange={handleOpenChange}>
				<DialogContent
					className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-md"
					showCloseButton={!isPending}
					onCloseAutoFocus={handleCloseAutoFocus}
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

					{/* Use an explicit live region so Orca presents the text update. */}
					<div
						data-slot="project-save-progress"
						aria-live="polite"
						aria-atomic="true"
						className="sr-only">
						{isPending ? "Saving project..." : ""}
					</div>

					{/* Mount a fresh form each time the dialog opens */}
					{open && (
						<ProjectForm
							key={project?.id ?? "new"}
							project={project}
							onSave={saveProject}
							onSaved={handleSaved}
							onCancel={() => onOpenChange(false)}
							isPending={isPending}
						/>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
}
