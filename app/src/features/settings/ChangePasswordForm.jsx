import { SpinnerIcon } from "@phosphor-icons/react";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { Button } from "@/components/ui/button";

import { changePasswordSchema } from "./settings-schemas";
import { changePassword } from "./security-actions";
import { usePasswordForm } from "./use-auth-security";

// Manage password changes for an authenticated account.
export default function ChangePasswordForm() {
	// Initialize the shared secure password form.
	const { form, errors, isSubmitting, onSubmit } = usePasswordForm({
		schema: changePasswordSchema,

		defaultValues: {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},

		name: "changePassword",

		action: changePassword,

		successMessage: "Password changed successfully.",
	});

	// Clear unsaved password values.
	function handleReset() {
		form.reset();
	}

	return (
		<>
			{/* Announce password changes outside the busy form. */}
			<ResourceStatus
				message={isSubmitting ? "Changing password..." : ""}
			/>

			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isSubmitting}
				className="flex flex-col gap-5">
				{/* Required current account password */}
				<TextField
					id="current-password"
					label="Current password"
					type="password"
					required
					autoComplete="current-password"
					placeholder="Enter your current password"
					readOnly={isSubmitting}
					error={errors.currentPassword?.message}
					{...form.register("currentPassword")}
				/>

				{/* Required new account password */}
				<div className="space-y-2">
					<TextField
						id="new-password"
						label="New password"
						aria-describedby="change-password-hint"
						type="password"
						required
						autoComplete="new-password"
						placeholder="Enter your new password"
						readOnly={isSubmitting}
						error={errors.newPassword?.message}
						{...form.register("newPassword")}
					/>

					{/* Associate password requirements with the input. */}
					<p
						id="change-password-hint"
						className="text-xs leading-relaxed text-muted-foreground">
						Use 12–128 characters and choose a password you don't
						use elsewhere.
					</p>
				</div>

				{/* Require confirmation of the new password */}
				<TextField
					id="confirm-new-password"
					label="Confirm new password"
					type="password"
					required
					autoComplete="new-password"
					placeholder="Confirm your new password"
					readOnly={isSubmitting}
					error={errors.confirmPassword?.message}
					{...form.register("confirmPassword")}
				/>

				{/* Announce sanitized authentication failures. */}
				<FormErrorAlert
					message={errors.root?.message}
					isPending={isSubmitting}
				/>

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

						{isSubmitting
							? "Changing password..."
							: "Change password"}
					</Button>
				</div>
			</form>
		</>
	);
}
