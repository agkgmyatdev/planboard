import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { applyAuthError } from "@/features/auth/apply-auth-error";
import { resetPassword } from "@/features/auth/auth-actions";
import { forgotPasswordSchema } from "@/features/auth/auth-schemas";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react";

export default function ForgotPasswordPage() {
	// Initialize the password reset form
	const form = useForm({
		resolver: zodResolver(forgotPasswordSchema),
		defaultValues: {
			email: "",
		},
	});

	// Handle password reset email requests
	const mutation = useMutation({
		mutationFn: resetPassword,
		retry: false,
		onError: (error) => {
			applyAuthError(error, form.setError);
		},
	});

	// Track the password reset request state
	const isPending = mutation.isPending;

	// Access form validation errors
	const { errors } = form.formState;

	// Submit the validated email address
	const onSubmit = form.handleSubmit((values) => {
		if (isPending) return;

		form.clearErrors();
		mutation.mutate(values);
	});

	return (
		<AuthCard
			title="Reset your password"
			description="Enter your email to receive a password reset link."
			footer={
				<Link
					to="/login"
					className="font-medium text-foreground underline-offset-4 hover:underline">
					Back to log in
				</Link>
			}>
			{/* Show a generic password reset confirmation */}
			{mutation.isSuccess ? (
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

					{/* Email confirmation message */}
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
					{/* Account email address */}
					<TextField
						id="email"
						label="Email"
						type="email"
						placeholder="you@example.com"
						autoComplete="email"
						disabled={isPending}
						error={errors.email?.message}
						{...form.register("email")}
					/>

					{/* Display general authentication errors */}
					{errors.root ? (
						<p
							role="alert"
							className="text-sm text-destructive">
							{errors.root.message}
						</p>
					) : null}

					{/* Request a password reset link */}
					<Button
						type="submit"
						size="lg"
						disabled={isPending}
						className="h-11 w-full rounded-lg">
						{isPending ? "Sending..." : "Send reset link"}
					</Button>
				</form>
			)}
		</AuthCard>
	);
}
