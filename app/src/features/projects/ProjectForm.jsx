import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { useForm, useWatch } from "react-hook-form";
import { CheckIcon } from "@phosphor-icons/react";

import { PROJECT_COLORS, projectFormSchema } from "./project-schema";

import { useCreateProject, useUpdateProject } from "./projects-queries";

import { applyApiError } from "../auth/apply-api-error";

import TextField from "@/components/TextField";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

// Human-readable labels for project colors
const COLOR_LABELS = {
	"#6366f1": "Indigo",
	"#10b981": "Green",
	"#f59e0b": "Amber",
	"#ef4444": "Red",
	"#3b82f6": "Blue",
	"#ec4899": "Pink",
};

// Shared form for creating and editing projects
export default function ProjectForm({ project, onDone }) {
	const isEdit = Boolean(project);

	// Initialize validated form values
	const form = useForm({
		resolver: zodResolver(projectFormSchema),
		defaultValues: {
			name: project?.name ?? "",
			description: project?.description ?? "",
			color: project?.color ?? PROJECT_COLORS[0],
		},
	});

	// Initialize project mutations
	const createMutation = useCreateProject();
	const updateMutation = useUpdateProject();

	const isPending = createMutation.isPending || updateMutation.isPending;

	// Submit validated project values
	const onSubmit = form.handleSubmit((values) => {
		if (isPending) return;

		// Store an empty description as null
		const body = {
			...values,
			description: values.description || null,
		};

		const options = {
			onSuccess: onDone,
			onError: (error) => applyApiError(error, form.setError),
		};

		// Choose the appropriate mutation
		if (isEdit) {
			updateMutation.mutate(
				{
					id: project.id,
					values: body,
				},
				options,
			);
		} else {
			createMutation.mutate(body, options);
		}
	});

	// Subscribe to selected color changes
	const color = useWatch({
		control: form.control,
		name: "color",
	});

	const { errors } = form.formState;

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isPending}
			className="flex min-w-0 flex-col gap-5">
			{/* Project name */}
			<TextField
				id="project-name"
				label="Project name"
				placeholder="Enter project name"
				autoComplete="off"
				error={errors.name?.message}
				disabled={isPending}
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
					disabled={isPending}
					aria-invalid={errors.description ? true : undefined}
					aria-describedby={
						errors.description
							? "project-description-error"
							: undefined
					}
					{...form.register("description")}
				/>

				{errors.description && (
					<p
						id="project-description-error"
						className="text-sm text-destructive">
						{errors.description.message}
					</p>
				)}
			</div>

			{/* Accessible project color picker */}
			<fieldset
				className="min-w-0 space-y-3"
				disabled={isPending}>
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
								"focus-visible:outline-2 focus-visible:outline-ring",
								"disabled:opacity-50",
								color === option && "ring-2 ring-foreground",
							)}
							style={{
								backgroundColor: option,
							}}>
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

				{errors.color && (
					<p className="text-sm text-destructive">
						{errors.color.message}
					</p>
				)}
			</fieldset>

			{/* Display server or network errors */}
			{errors.root && (
				<p
					role="alert"
					className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
					{errors.root.message}
				</p>
			)}

			{/* Responsive form actions */}
			<div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="outline"
					className="min-h-11"
					onClick={onDone}
					disabled={isPending}>
					Cancel
				</Button>

				<Button
					type="submit"
					className="min-h-11"
					disabled={isPending}>
					{isPending
						? "Saving..."
						: isEdit
							? "Save changes"
							: "Create project"}
				</Button>
			</div>
		</form>
	);
}
