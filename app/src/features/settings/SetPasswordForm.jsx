import { SpinnerIcon } from "@phosphor-icons/react";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { Button } from "@/components/ui/button";

import { setPasswordSchema } from "./settings-schemas";
import { setPassword } from "./security-actions";
import { usePasswordForm } from "./use-auth-security";

// Add password authentication to a Google account.
export default function SetPasswordForm() {
	// Initialize the shared secure password form.
	const { form, errors, isSubmitting, onSubmit } = usePasswordForm({
		schema: setPasswordSchema,

		defaultValues: {
			newPassword: "",
			confirmPassword: "",
		},

		name: "setPassword",

		action: setPassword,

		successMessage: "Password set successfully.",
	});

	// Clear unsaved password values.
	function handleReset() {
		form.reset();
	}

	return (
		<>
			{/* Announce password setup outside the busy form. */}
			<ResourceStatus
				message={isSubmitting ? "Setting password..." : ""}
			/>

			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isSubmitting}
				className="flex flex-col gap-5">
				{/* Required new account password */}
				<div className="space-y-2">
					<TextField
						id="setup-new-password"
						label="New password"
						aria-describedby="setup-password-hint"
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
						id="setup-password-hint"
						className="text-xs leading-relaxed text-muted-foreground">
						Use 12–128 characters and choose a password you don't
						use elsewhere.
					</p>
				</div>

				{/* Require confirmation of the new account password */}
				<TextField
					id="setup-confirm-password"
					label="Confirm new password"
					type="password"
					required
					autoComplete="new-password"
					placeholder="Confirm your new password"
					readOnly={isSubmitting}
					error={errors.confirmPassword?.message}
					{...form.register("confirmPassword")}
				/>

				{/* Explain the Google verification requirement */}
				<p
					id="setup-google-verification-hint"
					className="text-xs text-muted-foreground">
					You will be asked to verify your Google account before
					setting a password.
				</p>

				{/* Announce sanitized password setup failures. */}
				<FormErrorAlert
					message={errors.root?.message}
					isPending={isSubmitting}
				/>

				{/* Password setup actions */}
				<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					{/* Reset the password setup form */}
					<Button
						type="button"
						variant="outline"
						disabled={isSubmitting}
						onClick={handleReset}>
						Reset
					</Button>

					{/* Submit password setup */}
					<Button
						type="submit"
						aria-describedby="setup-google-verification-hint"
						disabled={isSubmitting}>
						{isSubmitting && (
							<SpinnerIcon
								aria-hidden="true"
								className="size-4 animate-spin"
							/>
						)}

						{isSubmitting ? "Setting password..." : "Set password"}
					</Button>
				</div>
			</form>
		</>
	);
}
