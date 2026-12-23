import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SpinnerIcon } from "@phosphor-icons/react";

import { applyApiError } from "@/features/auth/apply-api-error";

import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { profileFormSchema } from "./profile-schema";
import { useUpdateProfile } from "./settings-queries";

// Form for editing the authenticated user's profile
export default function ProfileForm({ user }) {
	// Initialize the form with the current profile information
	const form = useForm({
		resolver: zodResolver(profileFormSchema),

		defaultValues: {
			name: user.name ?? "",
		},

		mode: "onChange",
	});

	// Initialize the profile update mutation
	const mutation = useUpdateProfile();

	// Subscribe to form validation and submission states
	const { errors, isDirty, isValid, isSubmitting } = form.formState;

	// Prevent duplicate submissions while saving
	const isPending = mutation.isPending || isSubmitting;

	// Submit the validated profile information
	const onSubmit = form.handleSubmit(async (values) => {
		// Skip requests when the normalized name has not changed
		if (values.name === user.name) {
			form.reset({
				name: user.name,
			});

			return;
		}

		// Clear previous form-level errors
		form.clearErrors("root");

		try {
			// Save the updated profile to the server
			const updatedUser = await mutation.mutateAsync(values);

			// Reset the form using the saved server response
			form.reset({
				name: updatedUser.name,
			});
		} catch (error) {
			// Map server validation errors to form fields
			applyApiError(error, form.setError);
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
					autoComplete="name"
					placeholder="Enter your full name"
					readOnly={isPending}
					error={errors.name?.message}
					{...form.register("name")}
				/>

				<p className="text-xs text-muted-foreground">
					This name will appear on your PlanBoard profile.
				</p>
			</div>

			{/* Display form-level server errors */}
			{errors.root && (
				<p
					role="alert"
					className="text-sm text-destructive">
					{errors.root.message}
				</p>
			)}

			{/* Profile form actions */}
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				{/* Restore the last saved profile values */}
				<Button
					type="button"
					variant="outline"
					disabled={!isDirty || isPending}
					onClick={() => form.reset()}>
					Reset
				</Button>

				{/* Save the validated profile changes */}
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
