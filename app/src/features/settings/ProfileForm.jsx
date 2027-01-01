import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { SpinnerIcon } from "@phosphor-icons/react";

import { applyApiError } from "@/features/auth/auth-errors";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { Button } from "@/components/ui/button";

import { profileFormSchema } from "./settings-schemas";

import { useUpdateProfile } from "./settings-queries";

// Display the compact authenticated profile form.
export default function ProfileForm({ user }) {
	// Initialize the current profile values.
	const form = useForm({
		resolver: zodResolver(profileFormSchema),

		defaultValues: {
			name: user.name ?? "",
		},

		mode: "onChange",
	});

	// Initialize the profile update mutation.
	const mutation = useUpdateProfile();

	// Subscribe to validation and submission state.
	const { errors, isDirty, isValid, isSubmitting } = form.formState;

	// Prevent duplicate submissions while saving.
	const isPending = mutation.isPending || isSubmitting;

	// Allow an explicit retry after a form-level server error.
	const canRetry = errors.root?.type === "server" && !errors.name;

	// Preserve validation and pending-state protection.
	const canSave = isDirty && (isValid || canRetry) && !isPending;

	// Submit the validated profile information.
	const onSubmit = form.handleSubmit(async (values) => {
		// Skip requests when the normalized name has not changed.
		if (values.name === user.name) {
			form.reset({
				name: user.name,
			});

			return;
		}

		// Clear previous form-level errors.
		form.clearErrors("root");

		try {
			// Save the updated profile.
			const updatedUser = await mutation.mutateAsync(values);

			// Reset using the saved profile values.
			form.reset({
				name: updatedUser.name,
			});
		} catch (error) {
			// Only allow errors for the profile name.
			applyApiError(error, form.setError, ["name"]);
		}
	});

	return (
		<>
			{/* Announce profile updates outside the busy form. */}
			<ResourceStatus message={isPending ? "Saving profile..." : ""} />

			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isPending}
				className="@container/profile-form flex min-w-0 flex-col gap-4">
				{/* Display the editable profile name. */}
				<div className="min-w-0 space-y-2">
					<TextField
						id="profile-name"
						label="Full name"
						type="text"
						required
						aria-describedby="profile-name-hint"
						autoComplete="name"
						placeholder="Enter your full name"
						readOnly={isPending}
						error={errors.name?.message}
						className="min-w-0 rounded-lg shadow-none"
						{...form.register("name")}
					/>

					{/* Associate profile guidance with the input. */}
					<p
						id="profile-name-hint"
						className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
						This name will appear on your PlanBoard profile.
					</p>
				</div>

				{/* Announce sanitized profile update failures. */}
				<FormErrorAlert
					message={errors.root?.message}
					isPending={isPending}
					className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Display responsive profile form actions. */}
				<div className="flex min-w-0 flex-col-reverse gap-2 pt-1 @sm/profile-form:flex-row @sm/profile-form:justify-end">
					{/* Restore the last saved values. */}
					<Button
						type="button"
						variant="outline"
						className="min-h-11 rounded-lg px-4 shadow-none"
						disabled={!isDirty || isPending}
						onClick={() => form.reset()}>
						Reset
					</Button>

					{/* Save or explicitly retry validated changes. */}
					<Button
						type="submit"
						className="min-h-11 rounded-lg px-4 shadow-none"
						disabled={!canSave}>
						{isPending && (
							<SpinnerIcon
								aria-hidden="true"
								className="size-4 shrink-0 animate-spin"
							/>
						)}

						{isPending ? "Saving..." : "Save changes"}
					</Button>
				</div>
			</form>
		</>
	);
}
