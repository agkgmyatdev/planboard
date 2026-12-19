import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { applyApiError } from "@/features/auth/apply-api-error";
import { login } from "@/features/auth/auth-actions";
import { loginSchema } from "@/features/auth/auth-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router";

export default function LoginPage() {
	const form = useForm({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "", password: "" },
	});

	const mutation = useMutation({
		mutationFn: login,
		onError: (error) => applyApiError(error, form.setError),
	});

	const { errors } = form.formState;
	const onSubmit = form.handleSubmit((values) => mutation.mutate(values));

	return (
		<AuthCard
			title="Welcome back"
			description="Log in to your PlanBoard account."
			footer={
				<span>
					Don't have an account? {""}
					<Link
						to={"/register"}
						className="font-medium underline-offset-4 text-foreground hover:underline">
						Register
					</Link>
				</span>
			}>
			<form
				onSubmit={onSubmit}
				noValidate
				className="flex flex-col gap-5">
				<TextField
					id="email"
					label="Email"
					type="email"
                    placeholder="you@example.com"
					autoComplete="email"
					error={errors.email?.message}
					{...form.register("email")}
				/>
				<TextField
					id="password"
					label="Password"
					type="password"
                    placeholder="Enter your password"
					autoComplete="current-password"
					error={errors.password?.message}
					{...form.register("password")}
				/>
				{errors.root ? (
					<p
						role="alert"
						className="text-sm text-destructive">
						{errors.root.message}
					</p>
				) : null}

				<Button
					type="submit"
                    size="lg"
                    className="mt-1 h-11 w-full rounded-lg"
					disabled={mutation.isPending}>
					{mutation.isPending ? "Logging in..." : "Log in"}
				</Button>
			</form>
		</AuthCard>
	);
}
