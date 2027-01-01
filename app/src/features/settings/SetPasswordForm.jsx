import { ShieldCheckIcon, SpinnerIcon } from "@phosphor-icons/react";

import TextField from "@/components/TextField";
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { Button } from "@/components/ui/button";

import { setPasswordSchema } from "./settings-schemas";

import { setPassword } from "./security-actions";

import { usePasswordForm } from "./use-auth-security";

// Add password authentication through a compact account form.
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
				className="@container/password-form flex min-w-0 flex-col gap-4">
				{/* Required new account password. */}
				<div className="min-w-0 space-y-2">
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
						className="min-w-0 rounded-lg shadow-none"
						{...form.register("newPassword")}
					/>

					{/* Associate password requirements with the input. */}
					<p
						id="setup-password-hint"
						className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
						Use 12–128 characters and choose a password you don't
						use elsewhere.
					</p>
				</div>

				{/* Require confirmation of the new account password. */}
				<TextField
					id="setup-confirm-password"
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

				{/* Explain the Google verification requirement. */}
				<div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3">
					<ShieldCheckIcon
						aria-hidden="true"
						className="size-5 shrink-0 text-muted-foreground"
					/>

					<p
						id="setup-google-verification-hint"
						className="min-w-0 wrap-break-word text-xs leading-relaxed text-muted-foreground">
						You will be asked to verify your Google account before
						setting a password.
					</p>
				</div>

				{/* Announce sanitized password setup failures. */}
				<FormErrorAlert
					message={errors.root?.message}
					isPending={isSubmitting}
					className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
				/>

				{/* Display responsive password setup actions. */}
				<div className="flex min-w-0 flex-col-reverse gap-2 border-t border-border pt-3 @sm/password-form:flex-row @sm/password-form:justify-end">
					{/* Reset the password setup form. */}
					<Button
						type="button"
						variant="outline"
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
						disabled={isSubmitting}
						onClick={handleReset}>
						Reset
					</Button>

					{/* Submit password setup. */}
					<Button
						type="submit"
						aria-describedby="setup-google-verification-hint"
						className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
						disabled={isSubmitting}>
						{isSubmitting && (
							<SpinnerIcon
								aria-hidden="true"
								className="size-4 shrink-0 animate-spin"
							/>
						)}

						{isSubmitting ? "Setting password..." : "Set password"}
					</Button>
				</div>
			</form>
		</>
	);
}
