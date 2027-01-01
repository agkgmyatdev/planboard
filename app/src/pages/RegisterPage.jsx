import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";

import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";

import GoogleSignInButton from "@/features/auth/GoogleSignInButton";
import { applyAuthError } from "@/features/auth/auth-errors";
import { useAuthOperation } from "@/features/auth/use-auth-operation";
import { registerSchema } from "@/features/auth/auth-schemas";
import { register, loginWithGoogle } from "@/features/auth/auth-actions";
import AuthValidationFeedback from "@/features/auth/AuthValidationFeedback";

export default function RegisterPage() {
	// Initialize programmatic navigation.
	const navigate = useNavigate();

	// Track registration without a mutation cache.
	const { pending, isPending, run } = useAuthOperation();

	// Initialize the registration form.
	const form = useForm({
		resolver: zodResolver(registerSchema),

		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
	});

	const { errors } = form.formState;

	// Submit validated registration data directly.
	const onSubmit = form.handleSubmit((values) =>
		run(
			"register",
			() => {
				form.clearErrors();

				return register(values);
			},
			{
				// Redirect after successful account creation.
				onSuccess: () => {
					navigate("/login", { replace: true });
				},

				// Map only supported registration fields.
				onError: (error) => {
					applyAuthError(error, form.setError, [
						"name",
						"email",
						"password",
					]);
				},

				// Clear sensitive values after each request.
				onFinally: () => {
					form.setValue("password", "");
				},
			},
		),
	);

	// Start Google authentication directly.
	function handleGoogleSignIn() {
		return run(
			"google",
			() => {
				form.clearErrors();

				// Clear unused password values.
				form.setValue("password", "");

				return loginWithGoogle();
			},
			{
				onError: (error) => {
					applyAuthError(error, form.setError, [
						"name",
						"email",
						"password",
					]);
				},
			},
		);
	}

	return (
		<AuthCard
			pageTitle="Register"
			title="Create your account"
			description="Get started with your PlanBoard workspace."
			footer={
				<span>
					Already have an account?{" "}
					<Link
						to="/login"
						className="font-medium text-foreground underline underline-offset-4">
						Log in
					</Link>
				</span>
			}>
			{/* Announce validation feedback accessibly. */}
			<AuthValidationFeedback
				errors={errors}
				isPending={isPending}
			/>

			{/* Compact registration form. */}
			<form
				onSubmit={onSubmit}
				noValidate
				aria-busy={isPending}
				className="flex flex-col gap-4">
				{/* Required user display name. */}
				<TextField
					id="name"
					label="Name"
					type="text"
					required
					placeholder="Full name"
					autoComplete="name"
					disabled={isPending}
					announceError={false}
					error={errors.name?.message}
					className="h-11 rounded-lg shadow-none"
					{...form.register("name")}
				/>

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

				{/* Required new account password. */}
				<div className="space-y-2">
					<TextField
						id="password"
						label="Password"
						type="password"
						required
						placeholder="Create a password"
						autoComplete="new-password"
						aria-describedby="register-password-hint"
						disabled={isPending}
						announceError={false}
						error={errors.password?.message}
						className="h-11 rounded-lg shadow-none"
						{...form.register("password")}
					/>

					{/* Associate password requirements with the input. */}
					<p
						id="register-password-hint"
						className="text-xs leading-relaxed text-muted-foreground">
						Use 12–128 characters and choose a password you don't
						use elsewhere.
					</p>
				</div>

				{/* Display general authentication errors. */}
				{errors.root && (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				)}

				{/* Create an email and password account. */}
				<Button
					type="submit"
					size="lg"
					className="h-11 w-full rounded-lg font-semibold"
					disabled={isPending}>
					{pending === "register"
						? "Creating account..."
						: "Create account"}
				</Button>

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
