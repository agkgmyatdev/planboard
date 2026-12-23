import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SpinnerIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { applyAuthError } from "@/features/auth/apply-auth-error";

import { setPasswordSchema } from "./password-schema";
import { setPassword } from "./security-actions";

// Form for adding password authentication to a Google account
export default function SetPasswordForm() {
	// Manage password visibility
	const [showPasswords, setShowPasswords] = useState(false);

	// Initialize the password setup form
	const form = useForm({
		resolver: zodResolver(setPasswordSchema),

		defaultValues: {
			newPassword: "",
			confirmPassword: "",
		},

		mode: "onSubmit",
	});

	// Subscribe to form validation and submission states
	const { errors, isSubmitting } = form.formState;

	// Determine the input type based on password visibility
	const passwordType = showPasswords ? "text" : "password";

	// Submit the validated password setup form
	const onSubmit = form.handleSubmit(async (values) => {
		// Clear previous form-level errors
		form.clearErrors("root");

		try {
			// Reauthenticate and link password credentials
			await setPassword(values);

			// Clear sensitive values after a successful update
			form.reset();

			// Restore hidden password inputs
			setShowPasswords(false);

			// Notify the user after successful account linking
			toast.success("Password set successfully.");
		} catch (error) {
			// Map authentication errors to the correct form fields
			applyAuthError(error, (field, options) => {
				const targetField =
					field === "password"
						? "newPassword"
						: field === "newPassword" || field === "confirmPassword"
							? field
							: "root";

				form.setError(targetField, options);
			});
		}
	});

	// Clear unsaved password values
	function handleReset() {
		form.reset();
		setShowPasswords(false);
	}

	return (
		<form
			onSubmit={onSubmit}
			noValidate
			aria-busy={isSubmitting}
			className="flex flex-col gap-5">
			{/* New account password */}
			<div className="space-y-2">
				<TextField
					id="setup-new-password"
					label="New password"
					type={passwordType}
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

			{/* Confirm the new account password */}
			<TextField
				id="setup-confirm-password"
				label="Confirm new password"
				type={passwordType}
				autoComplete="new-password"
				placeholder="Confirm your new password"
				readOnly={isSubmitting}
				error={errors.confirmPassword?.message}
				{...form.register("confirmPassword")}
			/>

			{/* Toggle password visibility */}
			<div className="flex items-center gap-2">
				<Checkbox
					id="setup-show-passwords"
					checked={showPasswords}
					disabled={isSubmitting}
					onCheckedChange={(checked) => {
						setShowPasswords(checked === true);
					}}
				/>

				<Label
					htmlFor="setup-show-passwords"
					className="cursor-pointer text-sm font-normal">
					Show passwords
				</Label>
			</div>

			{/* Explain the Google verification requirement */}
			<p className="text-xs leading-relaxed text-muted-foreground">
				You will be asked to verify your Google account before setting a
				password.
			</p>

			{/* Display form-level authentication errors */}
			{errors.root && (
				<p
					role="alert"
					className="text-sm text-destructive">
					{errors.root.message}
				</p>
			)}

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
	);
}
