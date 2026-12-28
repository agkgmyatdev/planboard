import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { PROJECT_COLORS, projectFormSchema } from "./project-config";
import { applyApiError } from "@/features/auth/auth-errors";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

// Human-readable labels for project colors.
const COLOR_LABELS = {
	"#6366f1": "Indigo",
	"#10b981": "Green",
	"#f59e0b": "Amber",
	"#ef4444": "Red",
	"#3b82f6": "Blue",
	"#ec4899": "Pink",
};

// Shared form for creating and editing projects.
export default function ProjectForm({
	project,
	onSave,
	onSaved,
	onCancel,
	isPending,
}) {
	const isEdit = Boolean(project);

	// Initialize validated form values.
	const form = useForm({
		resolver: zodResolver(projectFormSchema),

		defaultValues: {
			name: project?.name ?? "",
			description: project?.description ?? "",
			color: project?.color ?? PROJECT_COLORS[0],
		},
	});

	// Track validation and submission state.
	const { errors, isSubmitting } = form.formState;

	const isSaving = isPending || isSubmitting;

	// Validate and submit the project.
	const onSubmit = form.handleSubmit(async (values) => {
		if (isPending) return;

		// Store an empty description as null.
		const body = {
			...values,
			description: values.description || null,
		};

		try {
			await onSave(body);

			onSaved();
		} catch (error) {
			// Restrict API errors to project form fields.
			applyApiError(error, form.setError, [
				"name",
				"description",
				"color",
			]);
		}
	});

	// Subscribe to selected color changes.
	const color = useWatch({
		control: form.control,
		name: "color",
	});

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isSaving}
			className="flex min-w-0 flex-col gap-5">
			{/* Required project name */}
			<TextField
				id="project-name"
				label="Project name"
				type="text"
				required
				placeholder="Enter project name"
				autoComplete="off"
				error={errors.name?.message}
				disabled={isSaving}
				{...form.register("name")}
			/>

			{/* Optional project description */}
			<div className="flex flex-col gap-2">
				<Label htmlFor="project-description">
					Description
					<span className="font-normal text-muted-foreground">
						(optional)
					</span>
				</Label>

				<Textarea
					id="project-description"
					placeholder="Describe your project..."
					className="min-h-24 resize-none rounded-lg bg-card"
					disabled={isSaving}
					aria-invalid={errors.description ? true : undefined}
					aria-describedby={
						errors.description
							? "project-description-error"
							: undefined
					}
					{...form.register("description")}
				/>

				{/* Keep validation messages in a mounted live region. */}
				<p
					id="project-description-error"
					aria-live="polite"
					aria-atomic="true"
					className={
						errors.description
							? "text-sm text-destructive"
							: "sr-only"
					}>
					{errors.description?.message ?? ""}
				</p>
			</div>

			{/* Accessible project color picker */}
			<fieldset
				className="min-w-0 space-y-3"
				aria-invalid={errors.color ? true : undefined}
				aria-describedby={
					errors.color ? "project-color-error" : undefined
				}
				disabled={isSaving}>
				<legend className="text-sm font-medium">Project color</legend>

				<div className="flex flex-wrap gap-3">
					{PROJECT_COLORS.map((option) => (
						<button
							key={option}
							type="button"
							aria-label={COLOR_LABELS[option] ?? option}
							aria-pressed={color === option}
							onClick={() =>
								form.setValue("color", option, {
									shouldValidate: true,
									shouldDirty: true,
								})
							}
							className={cn(
								"flex size-11 items-center justify-center rounded-full",
								"ring-offset-2 ring-offset-background transition-shadow",
								"disabled:opacity-50",
								color === option && "ring-2 ring-foreground",
								"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
							)}
							style={{ backgroundColor: option }}>
							{/* Indicate the selected color */}
							{color === option && (
								<span className="flex size-6 items-center justify-center rounded-full bg-background text-foreground">
									<CheckIcon
										weight="bold"
										className="size-4"
										aria-hidden="true"
									/>
								</span>
							)}
						</button>
					))}
				</div>

				{/* Associate color validation with the group. */}
				<p
					id="project-color-error"
					aria-live="polite"
					aria-atomic="true"
					className={
						errors.color ? "text-sm text-destructive" : "sr-only"
					}>
					{errors.color?.message ?? ""}
				</p>
			</fieldset>

			{/* Announce sanitized server errors through a persistent alert. */}
			<FormErrorAlert
				message={errors.root?.message}
				isPending={isSaving}
				className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
			/>

			{/* Responsive form actions */}
			<div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="outline"
					className="min-h-11"
					onClick={onCancel}
					disabled={isSaving}>
					Cancel
				</Button>

				<Button
					type="submit"
					className="min-h-11"
					disabled={isSaving}>
					{isSaving
						? "Saving..."
						: isEdit
							? "Save changes"
							: "Create project"}
				</Button>
			</div>
		</form>
	);
}
