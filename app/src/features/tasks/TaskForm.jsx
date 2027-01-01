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

// Shared compact form for creating and editing tasks.
export default function TaskForm({
	task,
	defaultToToday = false,
	onSave,
	onDone,
	isPending,
}) {
	// Determine the current form mode.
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

	// Build available project options.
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

	// Track validation and submission state.
	const { errors, isSubmitting } = form.formState;

	// Keep advanced validation errors visible.
	const hasAdvancedErrors = Boolean(
		errors.description || errors.status || errors.priority,
	);

	// Always display advanced fields in edit mode.
	const showAdvanced = isEdit || advancedOpen || hasAdvancedErrors;

	// Prevent duplicate form submissions.
	const isSaving = isPending || isSubmitting;

	// Prevent submission when project data is unavailable.
	const projectsUnavailable =
		projectsQuery.isPending || projectsQuery.isError;

	// Validate and submit the task.
	const onSubmit = form.handleSubmit(async (values) => {
		if (isPending || projectsUnavailable) return;

		// Convert validated form values into an API payload.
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
			className="@container/task-form flex min-w-0 flex-col gap-4">
			{/* Required task title. */}
			<TextField
				id="task-title"
				label="Task title"
				type="text"
				required
				placeholder="What needs to be done?"
				autoComplete="off"
				error={errors.title?.message}
				disabled={isSaving}
				className="rounded-lg shadow-none"
				{...form.register("title")}
			/>

			{/* Display responsive project and deadline fields. */}
			<div className="grid min-w-0 grid-cols-1 gap-3 @sm/task-form:grid-cols-2">
				{/* Optional project assignment. */}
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

				{/* Optional task deadline. */}
				<TextField
					id="task-due-date"
					label="Due date (optional)"
					type="date"
					error={errors.dueDate?.message}
					disabled={isSaving}
					className="min-w-0 rounded-lg shadow-none"
					{...form.register("dueDate")}
				/>
			</div>

			{/* Announce project loading. */}
			{projectsQuery.isPending && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Loading projects...
				</p>
			)}

			{/* Allow recovery from failed project queries. */}
			{projectsQuery.isError && (
				<Button
					type="button"
					variant="outline"
					className="min-h-11 rounded-lg shadow-none"
					disabled={isSaving}
					onClick={() => projectsQuery.refetch()}>
					Retry loading projects
				</Button>
			)}

			{/* Display advanced task details. */}
			<Collapsible
				open={showAdvanced}
				onOpenChange={setAdvancedOpen}
				className={cn(
					"min-w-0",

					!isEdit && "rounded-lg border border-border bg-card",
				)}>
				{/* Allow advanced options to collapse in create mode. */}
				{!isEdit && (
					<CollapsibleTrigger asChild>
						<Button
							type="button"
							variant="ghost"
							className="min-h-11 w-full justify-between rounded-lg px-3 shadow-none"
							disabled={isSaving || hasAdvancedErrors}>
							<span className="flex min-w-0 items-center gap-2">
								<FadersHorizontalIcon
									className="shrink-0 text-muted-foreground"
									aria-hidden="true"
								/>
								More options
							</span>

							<CaretDownIcon
								aria-hidden="true"
								className={cn(
									"shrink-0 text-muted-foreground transition-transform duration-200",

									showAdvanced && "rotate-180",
								)}
							/>
						</Button>
					</CollapsibleTrigger>
				)}

				{/* Summarize selected values when collapsed. */}
				{!showAdvanced && (
					<div className="flex min-w-0 flex-wrap gap-1.5 px-3 pb-3">
						<Badge
							variant="outline"
							className={cn(
								"h-auto min-h-5 max-w-full rounded-md border-transparent whitespace-normal",

								STATUS_STYLES[status],
							)}>
							{getOptionLabel(STATUS_OPTIONS, status)}
						</Badge>

						<Badge
							variant="outline"
							className={cn(
								"h-auto min-h-5 max-w-full rounded-md border-transparent whitespace-normal",

								PRIORITY_STYLES[priority],
							)}>
							{getOptionLabel(PRIORITY_OPTIONS, priority)}
						</Badge>
					</div>
				)}

				{/* Display advanced task fields. */}
				<CollapsibleContent
					className={cn(
						"min-w-0 space-y-4",

						!isEdit && "border-t border-border p-3",
					)}>
					{/* Optional description. */}
					<div className="flex min-w-0 flex-col gap-2">
						<Label htmlFor="task-description">
							Description (optional)
						</Label>

						<Textarea
							id="task-description"
							placeholder="Add task details..."
							className="min-h-20 resize-y rounded-lg bg-card shadow-none"
							disabled={isSaving}
							aria-invalid={errors.description ? true : undefined}
							aria-describedby={
								errors.description
									? "task-description-error"
									: undefined
							}
							{...form.register("description")}
						/>

						{/* Preserve the description validation live region. */}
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

					{/* Display responsive status and priority fields. */}
					<div className="grid min-w-0 grid-cols-1 gap-3 @sm/task-form:grid-cols-2">
						{/* Required task status. */}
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

						{/* Required task priority. */}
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

			{/* Announce sanitized server errors. */}
			<FormErrorAlert
				message={errors.root?.message}
				isPending={isSaving}
				className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
			/>

			{/* Display responsive form actions. */}
			<div className="flex min-w-0 flex-col-reverse gap-2 border-t border-border pt-3 @sm/task-form:flex-row @sm/task-form:justify-end">
				<Button
					type="button"
					variant="outline"
					className="min-h-11 rounded-lg px-4 shadow-none"
					onClick={onDone}
					disabled={isSaving}>
					Cancel
				</Button>

				<Button
					type="submit"
					className="min-h-11 rounded-lg px-4 shadow-none"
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
