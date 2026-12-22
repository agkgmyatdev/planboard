import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import { applyAuthError } from "@/features/auth/apply-auth-error";
import { register } from "@/features/auth/auth-actions";
import { registerSchema } from "@/features/auth/auth-schemas";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";

export default function RegisterPage() {
	// Initialize programmatic navigation
	const navigate = useNavigate();

	// Initialize the registration form
	const form = useForm({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
	});

	// Handle Firebase account registration
	const mutation = useMutation({
		mutationFn: register,

		// Redirect after successful account setup
		onSuccess: () => {
			navigate("/login", { replace: true });
		},

		// Display Firebase and API errors
		onError: (error) => {
			applyAuthError(error, form.setError);
		},
	});

	// Track the registration request state
	const isPending = mutation.isPending;

	// Access form validation errors
	const { errors } = form.formState;

	// Submit validated registration data
	const onSubmit = form.handleSubmit((values) => {
		if (isPending) return;

		form.clearErrors();
		mutation.mutate(values);
	});

	return (
		<AuthCard
			title="Create your account"
			description="Get started with your PlanBoard workspace."
			footer={
				<span>
					Already have an account?{" "}
					<Link
						to="/login"
						className="font-medium text-foreground underline-offset-4 hover:underline">
						Log in
					</Link>
				</span>
			}>
			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isPending}
				className="flex flex-col gap-5">
				{/* User display name */}
				<TextField
					id="name"
					label="Name"
					type="text"
					placeholder="Full name"
					autoComplete="name"
					disabled={isPending}
					error={errors.name?.message}
					{...form.register("name")}
				/>

				{/* User email address */}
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

				{/* New account password */}
				<div className="space-y-2">
					<TextField
						id="password"
						label="Password"
						type="password"
						placeholder="Create a password"
						autoComplete="new-password"
						disabled={isPending}
						error={errors.password?.message}
						{...form.register("password")}
					/>

					{/* Display password requirements */}
					<p className="text-xs text-muted-foreground">
						Use 12–128 characters for your password.
					</p>
				</div>

				{/* Display general registration errors */}
				{errors.root ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				) : null}

				{/* Create account button */}
				<Button
					type="submit"
					size="lg"
					className="mt-1 h-11 w-full rounded-lg"
					disabled={isPending}>
					{isPending ? "Creating account..." : "Create account"}
				</Button>
			</form>
		</AuthCard>
	);
}
