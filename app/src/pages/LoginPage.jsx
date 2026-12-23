import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import GoogleSignInButton from "@/features/auth/GoogleSignInButton";
import { applyAuthError } from "@/features/auth/apply-auth-error";

import {
	login,
	resendVerification,
	loginWithGoogle,
} from "@/features/auth/auth-actions";

import { loginSchema } from "@/features/auth/auth-schemas";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router";

export default function LoginPage() {
	// Initialize the login form
	const form = useForm({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	// Watch the current email address
	const email = useWatch({
		control: form.control,
		name: "email",
	});

	// Handle email and password authentication
	const mutation = useMutation({
		mutationFn: login,
		onError: (error) => {
			applyAuthError(error, form.setError);
		},
	});

	// Handle verification email requests
	const resendMutation = useMutation({
		mutationFn: resendVerification,
		onError: (error) => {
			applyAuthError(error, form.setError);
		},
	});

	// Handle Google authentication
	const googleMutation = useMutation({
		mutationFn: loginWithGoogle,
		retry: false,
		onError: (error) => {
			applyAuthError(error, form.setError);
		},
	});

	// Prevent overlapping authentication requests
	const isPending =
		mutation.isPending ||
		resendMutation.isPending ||
		googleMutation.isPending;

	// Show verification recovery only for the failed login account
	const showResendVerification =
		mutation.error?.code === "EMAIL_NOT_VERIFIED" &&
		mutation.variables?.email === email?.trim();

	// Access form validation errors
	const { errors } = form.formState;

	// Submit the email and password form
	const onSubmit = form.handleSubmit((values) => {
		if (isPending) return;

		form.clearErrors();
		mutation.mutate(values);
	});

	// Resend verification using validated credentials
	const handleResend = form.handleSubmit((values) => {
		if (isPending || !showResendVerification) return;

		form.clearErrors();
		resendMutation.mutate(values);
	});

	// Start Google authentication without form validation
	const handleGoogleSignIn = () => {
		if (isPending) return;

		// Clear the previous email authentication state
		mutation.reset();

		form.clearErrors();
		googleMutation.mutate();
	};

	return (
		<AuthCard
			title="Welcome back"
			description="Log in to your PlanBoard account."
			footer={
				<span>
					Don't have an account?{" "}
					<Link
						to="/register"
						className="font-medium text-foreground underline-offset-4 hover:underline">
						Register
					</Link>
				</span>
			}>
			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isPending}
				className="flex flex-col gap-5">
				{/* Email address */}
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

				{/* Account password */}
				<div className="space-y-2">
					<TextField
						id="password"
						label="Password"
						type="password"
						placeholder="Enter your password"
						autoComplete="current-password"
						disabled={isPending}
						error={errors.password?.message}
						{...form.register("password")}
					/>

					{/* Password recovery link */}
					<div className="flex justify-end">
						{isPending ? (
							<span className="text-sm text-muted-foreground">
								Forgot password?
							</span>
						) : (
							<Link
								to="/forgot-password"
								className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
								Forgot password?
							</Link>
						)}
					</div>
				</div>

				{/* Display general authentication errors */}
				{errors.root ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				) : null}

				{/* Email authentication actions */}
				<div className="flex flex-col gap-3">
					<Button
						type="submit"
						size="lg"
						className="h-11 w-full rounded-lg"
						disabled={isPending}>
						{mutation.isPending ? "Logging in..." : "Log in"}
					</Button>

					{/* Display verification recovery only when required */}
					{showResendVerification && (
						<Button
							type="button"
							variant="outline"
							size="lg"
							className="h-11 w-full rounded-lg"
							disabled={isPending}
							onClick={handleResend}>
							{resendMutation.isPending
								? "Sending..."
								: "Resend verification email"}
						</Button>
					)}
				</div>

				{/* Separate authentication methods */}
				<div className="flex items-center gap-3">
					<div className="h-px flex-1 bg-border" />

					<span className="text-xs text-muted-foreground">
						Or continue with
					</span>

					<div className="h-px flex-1 bg-border" />
				</div>

				{/* Google authentication option */}
				<GoogleSignInButton
					onClick={handleGoogleSignIn}
					isPending={googleMutation.isPending}
					disabled={isPending}
				/>
			</form>
		</AuthCard>
	);
}
