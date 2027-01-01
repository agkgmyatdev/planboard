import { SpinnerIcon } from "@phosphor-icons/react";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { Button } from "@/components/ui/button";

import { changePasswordSchema } from "./settings-schemas";

import { changePassword } from "./security-actions";

import { usePasswordForm } from "./use-auth-security";

// Manage password changes in a compact account form.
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
				className="@container/password-form flex min-w-0 flex-col gap-4">
				{/* Required current account password. */}
				<TextField
					id="current-password"
					label="Current password"
					type="password"
					required
					autoComplete="current-password"
					placeholder="Enter your current password"
					readOnly={isSubmitting}
					error={errors.currentPassword?.message}
					className="min-w-0 rounded-lg shadow-none"
					{...form.register("currentPassword")}
				/>

				{/* Required new account password. */}
				<div className="min-w-0 space-y-2">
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
						className="min-w-0 rounded-lg shadow-none"
						{...form.register("newPassword")}
					/>

					{/* Associate password requirements with the input. */}
					<p
						id="change-password-hint"
						className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
						Use 12–128 characters and choose a password you don't
						use elsewhere.
					</p>
				</div>

				{/* Require confirmation of the new password. */}
				<TextField
					id="confirm-new-password"
					label="Confirm new password"
					type="password"
					required
					autoComplete="new-password"
					placeholder="Confirm your new password"
					readOnly={isSubmitting}
					error={errors.confirmPassword?.message}
					className="min-w-0 rounded-lg shadow-none"
					{...form.register("confirmPassword")}
				/>

				{/* Announce sanitized authentication failures. */}
				<FormErrorAlert
					message={errors.root?.message}
					isPending={isSubmitting}
					className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Display responsive password form actions. */}
				<div className="flex min-w-0 flex-col-reverse gap-2 border-t border-border pt-3 @sm/password-form:flex-row @sm/password-form:justify-end">
					{/* Reset the password form. */}
					<Button
						type="button"
						variant="outline"
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
						disabled={isSubmitting}
						onClick={handleReset}>
						Reset
					</Button>

					{/* Submit the password change. */}
					<Button
						type="submit"
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
						disabled={isSubmitting}>
						{isSubmitting && (
							<SpinnerIcon
								aria-hidden="true"
								className="size-4 shrink-0 animate-spin"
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
