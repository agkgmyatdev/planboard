import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react";

import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { applyAuthError } from "@/features/auth/auth-errors";
import { useAuthOperation } from "@/features/auth/use-auth-operation";
import { resetPassword } from "@/features/auth/auth-actions";
import { forgotPasswordSchema } from "@/features/auth/auth-schemas";
import AuthValidationFeedback from "@/features/auth/AuthValidationFeedback";

export default function ForgotPasswordPage() {
	// Track the shared authentication operation.
	const { pending, isPending, run } = useAuthOperation();

	// Track only the reset confirmation state.
	const [isSent, setIsSent] = useState(false);

	// Initialize the password reset form.
	const form = useForm({
		resolver: zodResolver(forgotPasswordSchema),

		defaultValues: {
			email: "",
		},
	});

	const { errors } = form.formState;

	// Request a password reset without caching credentials.
	const onSubmit = form.handleSubmit((values) =>
		run(
			"reset",
			() => {
				form.clearErrors();

				return resetPassword(values);
			},
			{
				onSuccess: () => {
					// Clear the email after successful submission.
					form.setValue("email", "");
					setIsSent(true);
				},

				onError: (error) => {
					// Only allow the email field.
					applyAuthError(error, form.setError, ["email"]);
				},
			},
		),
	);

	return (
		<AuthCard
			pageTitle="Forgot Password"
			title="Reset your password"
			description="Enter your email to receive a password reset link."
			footer={
				<Link
					to="/login"
					className="font-medium text-foreground underline-offset-4 hover:underline">
					Back to log in
				</Link>
			}>
			<AuthValidationFeedback
				errors={errors}
				isPending={isPending}
			/>

			{/* Show a generic reset confirmation */}
			{isSent ? (
				<div
					role="status"
					className="space-y-4 rounded-xl border bg-muted/30 p-5">
					{/* Email confirmation icon */}
					<div className="flex size-11 items-center justify-center rounded-lg bg-background">
						<EnvelopeSimpleIcon
							aria-hidden="true"
							className="size-6"
						/>
					</div>

					{/* Avoid revealing whether the account exists */}
					<div className="space-y-2">
						<h2 className="font-semibold">Check your email</h2>

						<p className="text-sm leading-relaxed text-muted-foreground">
							If an eligible account exists, you will receive a
							password reset link. Check your inbox and spam
							folder.
						</p>
					</div>
				</div>
			) : (
				<form
					onSubmit={onSubmit}
					noValidate
					aria-busy={isPending}
					className="flex flex-col gap-5">
					{/* Required account email address */}
					<TextField
						id="email"
						label="Email"
						type="email"
						required
						placeholder="you@example.com"
						autoComplete="email"
						disabled={isPending}
						announceError={false}
						error={errors.email?.message}
						{...form.register("email")}
					/>

					{/* Display sanitized authentication errors */}
					{errors.root && (
						<p
							role="alert"
							className="text-sm text-destructive">
							{errors.root.message}
						</p>
					)}

					{/* Request a password reset link */}
					<Button
						type="submit"
						size="lg"
						disabled={isPending}
						className="h-11 w-full rounded-lg">
						{pending === "reset" ? "Sending..." : "Send reset link"}
					</Button>
				</form>
			)}
		</AuthCard>
	);
}
