import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router";

import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import GoogleSignInButton from "@/features/auth/GoogleSignInButton";
import { applyAuthError } from "@/features/auth/auth-errors";
import { useAuthOperation } from "@/features/auth/use-auth-operation";
import { loginSchema } from "@/features/auth/auth-schemas";
import AuthValidationFeedback from "@/features/auth/AuthValidationFeedback";

import {
	login,
	resendVerification,
	loginWithGoogle,
} from "@/features/auth/auth-actions";

export default function LoginPage() {
	// Track authentication without caching credentials.
	const { pending, isPending, run } = useAuthOperation();

	// Remember the email eligible for verification recovery.
	const [verificationEmail, setVerificationEmail] = useState(null);

	// Initialize the login form.
	const form = useForm({
		resolver: zodResolver(loginSchema),

		defaultValues: {
			email: "",
			password: "",
		},
	});

	// Observe the current email address.
	const email = useWatch({
		control: form.control,
		name: "email",
	});

	// Show verification recovery only for the matching email.
	const showResendVerification =
		verificationEmail !== null && verificationEmail === email?.trim();

	const { errors } = form.formState;

	// Authenticate using validated credentials.
	const onSubmit = form.handleSubmit((values) =>
		run(
			"login",
			() => {
				form.clearErrors();
				setVerificationEmail(null);

				return login(values);
			},
			{
				onError: (error) => {
					// Preserve the email needed for verification recovery.
					if (error?.code === "EMAIL_NOT_VERIFIED") {
						setVerificationEmail(values.email);
					}

					// Map errors only to supported login fields.
					applyAuthError(error, form.setError, ["email", "password"]);
				},

				onFinally: () => {
					// Clear the password after every attempted login.
					form.setValue("password", "");
				},
			},
		),
	);

	// Resend verification using newly entered credentials.
	const handleResend = form.handleSubmit((values) => {
		if (!showResendVerification || values.email !== verificationEmail) {
			return;
		}

		return run(
			"resend",
			() => {
				form.clearErrors();

				return resendVerification(values);
			},
			{
				onError: (error) => {
					applyAuthError(error, form.setError, ["email", "password"]);
				},

				onFinally: () => {
					form.setValue("password", "");
				},
			},
		);
	});

	// Start Google authentication directly.
	function handleGoogleSignIn() {
		return run(
			"google",
			() => {
				setVerificationEmail(null);
				form.clearErrors();
				form.setValue("password", "");

				return loginWithGoogle();
			},
			{
				onError: (error) => {
					applyAuthError(error, form.setError, ["email", "password"]);
				},
			},
		);
	}

	return (
		<AuthCard
			pageTitle="Login"
			title="Welcome back"
			description="Log in to your PlanBoard account."
			footer={
				<span>
					Don't have an account?{" "}
					<Link
						to="/register"
						className="font-medium text-foreground underline underline-offset-4">
						Register
					</Link>
				</span>
			}>
			{/* Announce validation feedback accessibly. */}
			<AuthValidationFeedback
				errors={errors}
				isPending={isPending}
			/>

			{/* Compact login form. */}
			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isPending}
				className="flex flex-col gap-4">
				{/* Required email address. */}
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
					className="h-11 rounded-lg shadow-none"
					{...form.register("email")}
				/>

				{/* Required account password. */}
				<div className="space-y-2">
					<TextField
						id="password"
						label="Password"
						type="password"
						required
						placeholder="Enter your password"
						autoComplete="current-password"
						disabled={isPending}
						announceError={false}
						error={errors.password?.message}
						className="h-11 rounded-lg shadow-none"
						{...form.register("password")}
					/>

					{/* Password recovery link. */}
					<div className="flex justify-end">
						{isPending ? (
							<span className="text-sm text-muted-foreground">
								Forgot password?
							</span>
						) : (
							<Link
								to="/forgot-password"
								className="text-sm font-medium text-foreground underline underline-offset-4">
								Forgot password?
							</Link>
						)}
					</div>
				</div>

				{/* Display sanitized authentication errors. */}
				{errors.root && (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				)}

				{/* Email authentication actions. */}
				<div className="flex flex-col gap-3">
					<Button
						type="submit"
						size="lg"
						className="h-11 w-full rounded-lg font-semibold"
						disabled={isPending}>
						{pending === "login" ? "Logging in..." : "Log in"}
					</Button>

					{/* Verification email recovery. */}
					{showResendVerification && (
						<Button
							type="button"
							variant="outline"
							size="lg"
							className="h-11 w-full rounded-lg"
							disabled={isPending}
							onClick={handleResend}>
							{pending === "resend"
								? "Sending..."
								: "Resend verification email"}
						</Button>
					)}
				</div>

				{/* Separate authentication methods. */}
				<div className="flex items-center gap-3">
					<div className="h-px flex-1 bg-border" />

					<span className="text-xs text-muted-foreground">or</span>

					<div className="h-px flex-1 bg-border" />
				</div>

				{/* Google authentication. */}
				<GoogleSignInButton
					onClick={handleGoogleSignIn}
					isPending={pending === "google"}
					disabled={isPending}
				/>
			</form>
		</AuthCard>
	);
}
