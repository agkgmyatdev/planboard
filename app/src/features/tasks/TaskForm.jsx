import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { taskFormSchema } from "./task-schema";
import { getTaskFormValues, toTaskPayload } from "./task-utils";
import { useProjects } from "../projects/projects-queries";
import { NO_PROJECT, PRIORITY_OPTIONS, STATUS_OPTIONS } from "./task-constants";
import { applyApiError } from "../auth/apply-api-error";
import TextField from "@/components/TextField";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import SelectField from "@/components/SelectField";
import { Button } from "@/components/ui/button";

// Shared form for creating and editing tasks
export default function TaskForm({ task, onSave, onDone, isPending }) {
	const isEdit = Boolean(task);

	// Initialize the form with validated default values
	const form = useForm({
		resolver: zodResolver(taskFormSchema),
		defaultValues: getTaskFormValues(task),
	});

	// Load projects for the project selection field
	const projectsQuery = useProjects();
	const projectOptions = [
		{
			value: NO_PROJECT,
			label: "No project",
		},
		...(projectsQuery.data ?? []).map((project) => ({
			value: project.id,
			label: project.name,
		})),
	];

	const { errors, isSubmitting } = form.formState;
	const isSaving = isPending || isSubmitting;
	const projectsUnavailable =
		projectsQuery.isPending || projectsQuery.isError;

	// Validate and submit the task form
	const onSubmit = form.handleSubmit(async (values) => {
		if (isPending || projectsUnavailable) return;

		const payload = toTaskPayload(values);
		try {
			await onSave(payload);
			onDone();
		} catch (error) {
			applyApiError(error, form.setError);
		}
	});

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isSaving}
			className="flex flex-col gap-5">
			<TextField
				id="Task-title"
				label="Task title"
				placeholder="Enter task title"
				autoComplete="off"
				error={errors.title?.message}
				disabled={isSaving}
				{...form.register("title")}
			/>
			<div className="flex flex-col gap-2">
				<Label htmlFor="task-description">Description</Label>
				<Textarea
					id="task-description"
					placeholder="Add task details..."
					className="min-h-24 resize-y rounded-lg bg-card"
					disabled={isSaving}
					aria-invalid={Boolean(errors.description)}
					aria-describedby={
						errors.description
							? "task-description-error"
							: undefined
					}
					{...form.register("description")}
				/>
				{errors.description ? (
					<p
						id="task-description-error"
						className="text-sm text-destructive">
						{errors.description.message}
					</p>
				) : null}
			</div>
			{/* Responsive status and priority fields */}
			<div className="grid gap-4 sm:grid-cols-2">
				<Controller
					name="status"
					control={form.control}
					render={({ field, fieldState }) => (
						<SelectField
							id="task-status"
							label="Status"
							options={STATUS_OPTIONS}
							name={field.name}
							value={field.value}
							onValueChange={field.onChange}
							onBlur={field.onBlur}
							ref={field.ref}
							error={fieldState.error?.message}
							disabled={isSaving}
						/>
					)}
				/>
				<Controller
					name="priority"
					control={form.control}
					render={({ field, fieldState }) => (
						<SelectField
							id="task-priority"
							label="Priority"
							options={PRIORITY_OPTIONS}
							name={field.name}
							value={field.value}
							onValueChange={field.onChange}
							onBlur={field.onBlur}
							ref={field.ref}
							error={fieldState.error?.message}
							disabled={isSaving}
						/>
					)}
				/>
			</div>
			<TextField
				id="task-due-date"
				label="Due date"
				type="date"
				error={errors.dueDate?.message}
				disabled={isSaving}
				{...form.register("dueDate")}
			/>
			<Controller
				name="projectId"
				control={form.control}
				render={({ field, fieldState }) => (
					<SelectField
						id="task-project"
						label="Project"
						options={projectOptions}
						placeholder="Choose a project"
						name={field.name}
						value={field.value}
						onValueChange={field.onChange}
						onBlur={field.onBlur}
						ref={field.ref}
						error={fieldState.error?.message}
						disabled={isSaving || projectsUnavailable}
					/>
				)}
			/>
			{projectsQuery.isPending ? (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Loading projects...
				</p>
			) : null}
			{projectsQuery.isError ? (
				<Button
					type="button"
					variant="outline"
					onClick={() => projectsQuery.refetch()}>
					Retry loading projects
				</Button>
			) : null}

			{/* Display server or network errors */}
			{errors.root ? (
				<div
					role="alert"
					className="rounded-lg border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
					{errors.root.message}
				</div>
			) : null}
			{/* Form actions */}
			<div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="outline"
					onClick={onDone}
					disabled={isSaving}>
					Cancel
				</Button>
				<Button
					type="submit"
					disabled={isSaving || projectsUnavailable}>
					{isSaving
						? "Saving..."
						: isEdit
							? "Save changes"
							: "Create task"}
				</Button>
			</div>
		</form>
	);
}
