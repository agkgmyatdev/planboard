import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CaretDownIcon, FadersHorizontalIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import { getOptionLabel, getTaskFormValues, toTaskPayload } from "./task-utils";

import { useProjects } from "../projects/projects-queries";

import {
	taskFormSchema,
	NO_PROJECT,
	PRIORITY_OPTIONS,
	PRIORITY_STYLES,
	STATUS_OPTIONS,
	STATUS_STYLES,
} from "./task-config";

import { applyApiError } from "@/features/auth/auth-errors";

import TextField from "@/components/TextField";
import SelectField from "@/components/SelectField";
import FormErrorAlert from "@/components/FormErrorAlert";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

// Shared form for creating and editing tasks.
// Shared form for creating and editing tasks.
export default function TaskForm({
	task,
	defaultToToday = false,
	onSave,
	onDone,
	isPending,
}) {
	const isEdit = Boolean(task);

	// Manage advanced option visibility.
	const [advancedOpen, setAdvancedOpen] = useState(false);

	// Initialize validated default values.
	const form = useForm({
		resolver: zodResolver(taskFormSchema),

		defaultValues: getTaskFormValues(task, {
			defaultToToday,
		}),

		// Preserve advanced values when their fields unmount.
		shouldUnregister: false,
	});

	// Load projects for the project selection field.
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

	// Watch status and priority for the collapsed summary.
	const [status, priority] = useWatch({
		control: form.control,
		name: ["status", "priority"],
	});

	const { errors, isSubmitting } = form.formState;

	// Keep advanced validation errors visible.
	const hasAdvancedErrors = Boolean(
		errors.description || errors.status || errors.priority,
	);

	const showAdvanced = isEdit || advancedOpen || hasAdvancedErrors;

	// Track the submission state.
	const isSaving = isPending || isSubmitting;

	const projectsUnavailable =
		projectsQuery.isPending || projectsQuery.isError;

	// Validate and submit the task.
	const onSubmit = form.handleSubmit(async (values) => {
		if (isPending || projectsUnavailable) return;

		const payload = toTaskPayload(values);

		try {
			await onSave(payload);

			onDone();
		} catch (error) {
			// Restrict API errors to supported task fields.
			applyApiError(error, form.setError, [
				"title",
				"description",
				"status",
				"priority",
				"dueDate",
				"projectId",
			]);
		}
	});

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isSaving}
			className="flex min-w-0 flex-col gap-5">
			{/* Required task title */}
			<TextField
				id="task-title"
				label="Task title"
				type="text"
				required
				placeholder="What needs to be done?"
				autoComplete="off"
				error={errors.title?.message}
				disabled={isSaving}
				{...form.register("title")}
			/>

			{/* Optional project assignment */}
			<Controller
				name="projectId"
				control={form.control}
				render={({ field, fieldState }) => (
					<SelectField
						id="task-project"
						label="Project (optional)"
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

			{/* Project loading state */}
			{projectsQuery.isPending && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Loading projects...
				</p>
			)}

			{/* Retry failed project queries */}
			{projectsQuery.isError && (
				<Button
					type="button"
					variant="outline"
					onClick={() => projectsQuery.refetch()}>
					Retry loading projects
				</Button>
			)}

			{/* Optional task deadline */}
			<TextField
				id="task-due-date"
				label="Due date (optional)"
				type="date"
				error={errors.dueDate?.message}
				disabled={isSaving}
				{...form.register("dueDate")}
			/>

			{/* Advanced task details */}
			<Collapsible
				open={showAdvanced}
				onOpenChange={setAdvancedOpen}>
				{/* Display toggle only in create mode. */}
				{!isEdit && (
					<CollapsibleTrigger asChild>
						<Button
							type="button"
							variant="ghost"
							className="min-h-11 w-full justify-between"
							disabled={isSaving || hasAdvancedErrors}>
							<span className="flex items-center gap-2">
								<FadersHorizontalIcon aria-hidden="true" />
								More options
							</span>

							<CaretDownIcon
								aria-hidden="true"
								className={cn(
									"transition-transform",
									showAdvanced && "rotate-180",
								)}
							/>
						</Button>
					</CollapsibleTrigger>
				)}

				{/* Show selected values when collapsed. */}
				{!showAdvanced && (
					<div className="flex flex-wrap gap-2 pt-2">
						<Badge
							variant="outline"
							className={cn(
								"border-transparent",
								STATUS_STYLES[status],
							)}>
							{getOptionLabel(STATUS_OPTIONS, status)}
						</Badge>

						<Badge
							variant="outline"
							className={cn(
								"border-transparent",
								PRIORITY_STYLES[priority],
							)}>
							{getOptionLabel(PRIORITY_OPTIONS, priority)}
						</Badge>
					</div>
				)}

				{/* Advanced task fields */}
				<CollapsibleContent
					className={cn("space-y-4", !isEdit && "pt-3")}>
					{/* Optional description */}
					<div className="flex flex-col gap-2">
						<Label htmlFor="task-description">
							Description (optional)
						</Label>

						<Textarea
							id="task-description"
							placeholder="Add task details..."
							className="min-h-24 resize-y rounded-lg bg-card"
							disabled={isSaving}
							aria-invalid={errors.description ? true : undefined}
							aria-describedby={
								errors.description
									? "task-description-error"
									: undefined
							}
							{...form.register("description")}
						/>

						{/* Keep the live region mounted while advanced fields are open. */}
						<p
							id="task-description-error"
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

					{/* Responsive status and priority fields */}
					<div className="grid gap-4 sm:grid-cols-2">
						{/* Required task status */}
						<Controller
							name="status"
							control={form.control}
							render={({ field, fieldState }) => (
								<SelectField
									id="task-status"
									label="Status"
									required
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

						{/* Required task priority */}
						<Controller
							name="priority"
							control={form.control}
							render={({ field, fieldState }) => (
								<SelectField
									id="task-priority"
									label="Priority"
									required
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
				</CollapsibleContent>
			</Collapsible>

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
					onClick={onDone}
					disabled={isSaving}>
					Cancel
				</Button>

				<Button
					type="submit"
					className="min-h-11"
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
