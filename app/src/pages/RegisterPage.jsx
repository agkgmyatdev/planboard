import AuthCard from "@/components/AuthCard";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { applyApiError } from "@/features/auth/apply-api-error";
import { register } from "@/features/auth/auth-actions";
import { registerSchema } from "@/features/auth/auth-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router";

export default function RegisterPage() {
    const form = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {name: "", email: "", password: "" },
    });

    const mutation = useMutation({
        mutationFn: register,
        onError: (error) => applyApiError(error, form.setError),
    });

    const { errors } = form.formState;
    const onSubmit = form.handleSubmit((values) => mutation.mutate(values));

    return (
        <AuthCard
            title="Create your account"
            description="Start organizing your tasks"
            footer={
                <span>
                    Already have an account? {""}
                    <Link
                        to={"/login"}
                        className="text-foreground underline">
                        Login
                    </Link>
                </span>
            }>
            <form
                onSubmit={onSubmit}
                noValidate
                className="flex flex-col gap-5">
                <TextField
                    id="name"
                    label="Name"
                    type="name"
                    autoComplete="name"
                    error={errors.name?.message}
                    {...form.register("name")}
                />
                <TextField
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    {...form.register("email")}
                />
                <TextField
                    id="password"
                    label="Password"
                    type="password"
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
                    type="sumbit"
                    disabled={mutation.isPending}>
                    {mutation.isPending ? "Creating account..." : "Create account"}
                </Button>
            </form>
        </AuthCard>
    );
}
