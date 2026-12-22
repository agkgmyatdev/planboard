import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { applyAuthError } from "@/features/auth/apply-auth-error";
import { login, resendVerification } from "@/features/auth/auth-actions";
import { loginSchema } from "@/features/auth/auth-schemas";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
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

	// Handle email and password authentication
	const mutation = useMutation({
		mutationFn: login,
		onError: (error) => applyAuthError(error, form.setError),
	});

	// Handle verification email requests
	const resendMutation = useMutation({
		mutationFn: resendVerification,
		onError: (error) => applyAuthError(error, form.setError),
	});

	// Prevent overlapping authentication requests
	const isPending = mutation.isPending || resendMutation.isPending;

	// Access validation and authentication errors
	const { errors } = form.formState;

	// Submit the login form
	const onSubmit = form.handleSubmit((values) => {
		if (isPending) return;

		form.clearErrors();
		mutation.mutate(values);
	});

	// Validate credentials before resending verification
	const handleResend = form.handleSubmit((values) => {
		if (isPending) return;

		form.clearErrors();
		resendMutation.mutate(values);
	});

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

				{/* Display general authentication errors */}
				{errors.root ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				) : null}

				{/* Login and verification actions */}
				<div className="flex flex-col gap-3">
					<Button
						type="submit"
						size="lg"
						className="h-11 w-full rounded-lg"
						disabled={isPending}>
						{mutation.isPending ? "Logging in..." : "Log in"}
					</Button>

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
				</div>
			</form>
		</AuthCard>
	);
}
