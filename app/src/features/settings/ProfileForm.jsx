import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SpinnerIcon } from "@phosphor-icons/react";

import { applyApiError } from "@/features/auth/auth-errors";

import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { profileFormSchema } from "./settings-schemas";
import { useUpdateProfile } from "./settings-queries";

// Form for editing the authenticated user's profile.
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
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isPending}
			className="flex flex-col gap-5">
			{/* Editable display name */}
			<div className="space-y-2">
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
					{...form.register("name")}
				/>

				{/* Associate profile guidance with the input. */}
				<p
					id="profile-name-hint"
					className="text-xs text-muted-foreground">
					This name will appear on your PlanBoard profile.
				</p>
			</div>

			{/* Display sanitized form-level errors */}
			{errors.root && (
				<p
					role="alert"
					className="text-sm text-destructive">
					{errors.root.message}
				</p>
			)}

			{/* Profile form actions */}
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				{/* Restore the last saved values */}
				<Button
					type="button"
					variant="outline"
					disabled={!isDirty || isPending}
					onClick={() => form.reset()}>
					Reset
				</Button>

				{/* Save validated profile changes */}
				<Button
					type="submit"
					disabled={!isDirty || !isValid || isPending}>
					{isPending && (
						<SpinnerIcon
							aria-hidden="true"
							className="size-4 animate-spin"
						/>
					)}

					{isPending ? "Saving..." : "Save changes"}
				</Button>
			</div>
		</form>
	);
}
