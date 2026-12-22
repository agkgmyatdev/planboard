import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { useForm, useWatch } from "react-hook-form";

import { PROJECT_COLORS, projectFormSchema } from "./project-schema";
import { useCreateProject, useUpdateProject } from "./projects-queries";

import { applyApiError } from "../auth/apply-api-error";

import TextField from "@/components/TextField";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function ProjectForm({ project, onDone }) {
	const isEdit = Boolean(project);

	const form = useForm({
		resolver: zodResolver(projectFormSchema),
		defaultValues: {
			name: project?.name ?? "",
			description: project?.description ?? "",
			color: project?.color ?? PROJECT_COLORS[0],
		},
	});

	const createMutation = useCreateProject();
	const updateMutation = useUpdateProject();
	const isPending = createMutation.isPending || updateMutation.isPending;

	const onSubmit = form.handleSubmit((values) => {
		// An empty description is stored as null
		const body = { ...values, description: values.description || null };
		const options = {
			onSuccess: onDone,
			onError: (error) => applyApiError(error, form.setError),
		};

		if (isEdit) {
			updateMutation.mutate({ id: project.id, values: body }, options);
		} else {
			createMutation.mutate(body, options);
		}
	});

	// Subscribe to changes in the selected project color
	const color = useWatch({
		control: form.control,
		name: "color",
	});
	const { errors } = form.formState;

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			className="flex flex-col gap-5">
			<TextField
				id="project-name"
				label="Name"
				autoComplete="off"
				error={errors.name?.message}
				{...form.register("name")}
			/>

			<div className="flex flex-col gap-2">
				<Label htmlFor="project-description">Description</Label>
				<Textarea
					id="project-description"
					className="min-h-24 resize-none"
					aria-invalid={errors.description ? true : undefined}
					{...form.register("description")}
				/>
				{errors.description ? (
					<p className="text-sm text-destructive">
						{errors.description.message}
					</p>
				) : null}
			</div>

			<div className="flex flex-col gap-2">
				<label>Color</label>
				<div className="flex flex-wrap gap-3">
					{PROJECT_COLORS.map((option) => (
						<button
							key={option}
							type="button"
							aria-label={`Color ${option}`}
							aria-pressed={color === option}
							onClick={() =>
								form.setValue("color", option, {
									shouldValidate: true,
								})
							}
							className={cn(
								"size-8 rounded-full ring-offset-2 ring-offset-background transition-shadow",
								color === option && "ring-2 ring-foreground",
							)}
							style={{ backgroundColor: option }}
						/>
					))}
				</div>
				{errors.color ? (
					<p className="text-sm text-destructive">
						{errors.color.message}
					</p>
				) : null}
			</div>

			{errors.root ? (
				<p
					role="alert"
					className="text-sm text-destructive">
					{errors.root.message}
				</p>
			) : null}

			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="outline"
					onClick={onDone}
					disabled={isPending}>
					Cancel
				</Button>
				<Button
					type="submit"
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
