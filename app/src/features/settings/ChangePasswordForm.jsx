import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SpinnerIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { applyAuthError } from "@/features/auth/apply-auth-error";

import { changePasswordSchema } from "./password-schema";
import { changePassword } from "./security-actions";

// Form for changing the authenticated user's password
export default function ChangePasswordForm() {
	// Initialize the password change form
	const form = useForm({
		resolver: zodResolver(changePasswordSchema),

		defaultValues: {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},

		mode: "onSubmit",
	});

	// Subscribe to form validation and submission states
	const { errors, isSubmitting } = form.formState;

	// Submit validated password changes
	const onSubmit = form.handleSubmit(async (values) => {
		// Clear previous form-level errors
		form.clearErrors("root");

		try {
			// Change the password through Firebase Authentication
			await changePassword(values);

			// Clear sensitive form values after a successful update
			form.reset();

			// Notify the user after a successful update
			toast.success("Password changed successfully.");
		} catch (error) {
			// Map authentication errors to the correct form fields
			applyAuthError(error, (field, options) => {
				const targetField =
					field === "password"
						? "newPassword"
						: field === "email"
							? "root"
							: field;

				form.setError(targetField, options);
			});
		}
	});

	// Clear unsaved password values
	function handleReset() {
		form.reset();
	}

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isSubmitting}
			className="flex flex-col gap-5">
			{/* Current account password */}
			<TextField
				id="current-password"
				label="Current password"
				type="password"
				autoComplete="current-password"
				placeholder="Enter your current password"
				readOnly={isSubmitting}
				error={errors.currentPassword?.message}
				{...form.register("currentPassword")}
			/>

			{/* New account password */}
			<div className="space-y-2">
				<TextField
					id="new-password"
					label="New password"
					type="password"
					autoComplete="new-password"
					placeholder="Enter your new password"
					readOnly={isSubmitting}
					error={errors.newPassword?.message}
					{...form.register("newPassword")}
				/>

				<p className="text-xs text-muted-foreground">
					Use between 12 and 128 characters.
				</p>
			</div>

			{/* Confirm the new password */}
			<TextField
				id="confirm-new-password"
				label="Confirm new password"
				type="password"
				autoComplete="new-password"
				placeholder="Confirm your new password"
				readOnly={isSubmitting}
				error={errors.confirmPassword?.message}
				{...form.register("confirmPassword")}
			/>

			{/* Display form-level authentication errors */}
			{errors.root && (
				<p
					role="alert"
					className="text-sm text-destructive">
					{errors.root.message}
				</p>
			)}

			{/* Password form actions */}
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				{/* Reset the password form */}
				<Button
					type="button"
					variant="outline"
					disabled={isSubmitting}
					onClick={handleReset}>
					Reset
				</Button>

				{/* Submit the password change */}
				<Button
					type="submit"
					disabled={isSubmitting}>
					{isSubmitting && (
						<SpinnerIcon
							aria-hidden="true"
							className="size-4 animate-spin"
						/>
					)}

					{isSubmitting ? "Changing password..." : "Change password"}
				</Button>
			</div>
		</form>
	);
}
