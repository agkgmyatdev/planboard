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

	// Preserve accessible success announcements.
	const successMessageRef = useRef(null);

	const announcementTimerRef = useRef(null);

	const [announcement, setAnnouncement] = useState("");

	// Clear pending announcements when the component unmounts.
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

	// Close the dialog after a successful mutation.
	function handleSaved() {
		successMessageRef.current = project
			? "Project updated successfully"
			: "Project created successfully";

		onOpenChange(false);
	}

	// Restore focus and announce the successful result.
	function handleCloseAutoFocus(event) {
		onCloseAutoFocus?.(event);

		// The page live region is available again after closing.
		const message = successMessageRef.current;

		successMessageRef.current = null;

		if (message) {
			// Allow focus restoration and the updated list to settle.
			announcementTimerRef.current = setTimeout(() => {
				setAnnouncement(message);
			}, 300);
		}
	}

	return (
		<>
			{/* Preserve an accessible project save result. */}
			<div
				data-slot="project-save-result"
				aria-live="polite"
				aria-atomic="true"
				className={
					announcement
						? "rounded-lg border border-task-done/20 bg-task-done/5 px-3 py-2.5 text-sm font-medium text-task-done"
						: "sr-only"
				}>
				{announcement}
			</div>

			<Dialog
				open={open}
				onOpenChange={handleOpenChange}>
				<DialogContent
					className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-4 shadow-lg ring-0 sm:max-w-md sm:p-5"
					showCloseButton={!isPending}
					onCloseAutoFocus={handleCloseAutoFocus}
					onEscapeKeyDown={preventPendingDismissal}
					onInteractOutside={preventPendingDismissal}>
					{/* Display the compact dialog heading. */}
					<DialogHeader className="min-w-0 gap-1.5 pr-8">
						<DialogTitle className="wrap-break-word text-lg font-semibold leading-tight tracking-tight">
							{project ? "Edit project" : "New project"}
						</DialogTitle>

						<DialogDescription className="text-sm leading-relaxed">
							{project
								? "Update your project details."
								: "Organize related tasks in one place."}
						</DialogDescription>
					</DialogHeader>

					{/* Preserve accessible progress announcements. */}
					<div
						data-slot="project-save-progress"
						aria-live="polite"
						aria-atomic="true"
						className="sr-only">
						{isPending ? "Saving project..." : ""}
					</div>

					{/* Mount a fresh form each time the dialog opens. */}
					{open && (
						<ProjectForm
							key={project?.id ?? "new"}
							project={project}
							onSave={saveProject}
							onSaved={handleSaved}
							onCancel={() => handleOpenChange(false)}
							isPending={isPending}
						/>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
}
