import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { SpinnerIcon, TrashIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import {
	AlertDialog,
	AlertDialogTrigger,
	AlertDialogContent,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import TextField from "@/components/TextField";

import { auth } from "@/lib/firebase";
import { createApiError, isApiError } from "@/lib/api/api-error";

import { applyAuthError } from "@/features/auth/apply-auth-error";

import { useAuthSecurity } from "./use-auth-security";
import { useDeleteAccount } from "./settings-queries";
import { deleteAccountSchema } from "./account-deletion-schema";

import {
	reauthenticateDeletionWithPassword,
	reauthenticateDeletionWithGoogle,
} from "./account-deletion-actions";

// Confirm account ownership before requesting irreversible deletion
export default function DeleteAccountDialog({ user }) {
	const security = useAuthSecurity();
	const mutation = useDeleteAccount();

	// Capture the account when opening the dialog
	const [target, setTarget] = useState(null);
	const [phase, setPhase] = useState("idle");

	// Prevent duplicate submissions and requests after unmounting
	const submitting = useRef(false);
	const mounted = useRef(false);

	useEffect(() => {
		mounted.current = true;

		return () => {
			mounted.current = false;
		};
	}, []);

	// Initialize the account deletion form
	const form = useForm({
		defaultValues: {
			confirmation: "",
			method: "password",
			currentPassword: "",
		},
	});

	const method = useWatch({
		control: form.control,
		name: "method",
	});

	const { errors } = form.formState;
	const busy = phase !== "idle";

	// Enable deletion only for supported verified accounts
	const canOpen = Boolean(
		security?.emailVerified && (security.hasPassword || security.hasGoogle),
	);

	const sessionChanged = Boolean(target && security?.uid !== target.uid);

	// Capture the account or clear form values when closing
	function handleOpenChange(open) {
		if (submitting.current) return;

		if (!open) {
			form.reset();
			mutation.reset();
			setTarget(null);
			return;
		}

		const currentUser = auth.currentUser;

		// Ensure the Firebase identity matches the displayed account
		if (
			!canOpen ||
			!currentUser?.email ||
			currentUser.uid !== security?.uid ||
			currentUser.email.trim().toLowerCase() !==
				user.email?.trim().toLowerCase()
		) {
			toast.error(
				"Authentication session changed. Please sign in again.",
			);
			return;
		}

		// Resolve the available reauthentication methods
		const providers = currentUser.providerData.map(
			(provider) => provider.providerId,
		);

		const hasPassword = providers.includes("password");
		const hasGoogle = providers.includes("google.com");

		if (!currentUser.emailVerified || (!hasPassword && !hasGoogle)) {
			toast.error("Account verification is unavailable.");
			return;
		}

		// Select an available authentication method
		form.reset({
			confirmation: "",
			method: hasPassword ? "password" : "google.com",
			currentPassword: "",
		});

		mutation.reset();

		// Preserve the original account identity
		setTarget({
			user: currentUser,
			uid: currentUser.uid,
			email: currentUser.email,
			hasPassword,
			hasGoogle,
		});
	}

	// Verify the selected account, then send one deletion request
	async function handleSubmit(event) {
		event.preventDefault();

		if (submitting.current || !target) return;

		form.clearErrors();

		// Validate synchronously to preserve the Google popup's user gesture
		const result = deleteAccountSchema.safeParse(form.getValues());

		if (!result.success) {
			for (const issue of result.error.issues) {
				const field = issue.path[0];

				form.setError(
					field === "confirmation" || field === "currentPassword"
						? field
						: "root",
					{
						type: "validation",
						message: issue.message,
					},
				);
			}

			return;
		}

		const values = result.data;

		submitting.current = true;
		setPhase("verifying");

		let deletionStarted = false;

		try {
			// Prevent deletion after an account or provider change
			if (
				auth.currentUser !== target.user ||
				auth.currentUser.email !== target.email ||
				(values.method === "password" && !target.hasPassword) ||
				(values.method === "google.com" && !target.hasGoogle)
			) {
				throw createApiError(401, "Authentication session changed.");
			}

			// Reauthenticate using the selected sign-in method
			const verifiedUser =
				values.method === "password"
					? await reauthenticateDeletionWithPassword(
							target.user,
							values.currentPassword,
						)
					: await reauthenticateDeletionWithGoogle(target.user);

			// Do not delete if the user left during verification
			if (!mounted.current) return;

			// Recheck the original identity after reauthentication
			if (
				auth.currentUser !== target.user ||
				auth.currentUser.email !== target.email
			) {
				throw createApiError(401, "Authentication session changed.");
			}

			// Clear the password before calling the backend
			form.setValue("currentPassword", "");

			setPhase("deleting");
			deletionStarted = true;

			await mutation.mutateAsync(verifiedUser);

			// Close after the server acknowledges deletion
			if (mounted.current) {
				form.reset();
				setTarget(null);
			}
		} catch (error) {
			if (!mounted.current) return;

			if (deletionStarted) {
				// A lost response does not prove the deletion failed
				const message =
					isApiError(error) &&
					(error.status < 500 || error.status === 503)
						? error.message
						: "Could not confirm deletion. Check your account status before trying again.";

				form.setError("root", {
					type: "server",
					message,
				});
			} else {
				// Preserve password field errors
				applyAuthError(error, (field, options) => {
					form.setError(
						field === "currentPassword" ? field : "root",
						options,
					);
				});
			}
		} finally {
			submitting.current = false;

			if (mounted.current) {
				// Remove sensitive form values after every attempt
				form.setValue("currentPassword", "");
				setPhase("idle");
			}
		}
	}

	return (
		<AlertDialog
			open={Boolean(target)}
			onOpenChange={handleOpenChange}>
			{/* Open the account deletion dialog */}
			<AlertDialogTrigger asChild>
				<Button
					type="button"
					variant="destructive"
					className="w-full sm:w-auto"
					disabled={!canOpen || busy}>
					<TrashIcon aria-hidden="true" />
					Delete account
				</Button>
			</AlertDialogTrigger>

			{target && (
				<AlertDialogContent className="max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto">
					<AlertDialogHeader>
						<AlertDialogTitle>
							Delete your account?
						</AlertDialogTitle>

						<AlertDialogDescription>
							Your account, projects and tasks will be permanently
							deleted. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>

					<form
						onSubmit={handleSubmit}
						noValidate
						aria-busy={busy}
						className="space-y-5">
						{/* Display the exact account being deleted */}
						<div className="rounded-lg bg-muted p-3">
							<p className="text-xs text-muted-foreground">
								Account to delete
							</p>

							<p className="break-all text-sm font-medium">
								{target.email}
							</p>
						</div>

						{/* Require explicit deletion confirmation */}
						<TextField
							id="delete-account-confirmation"
							label="Type DELETE to confirm"
							placeholder="DELETE"
							autoComplete="off"
							readOnly={busy}
							error={errors.confirmation?.message}
							{...form.register("confirmation")}
						/>

						{/* Show provider selection only when both are linked */}
						{target.hasPassword && target.hasGoogle && (
							<fieldset
								disabled={busy}
								className="space-y-2">
								<legend className="mb-2 text-sm font-medium">
									Verify with
								</legend>

								{[
									{
										value: "password",
										label: "Email & Password",
									},
									{
										value: "google.com",
										label: "Google",
									},
								].map((option) => (
									<label
										key={option.value}
										className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm">
										<input
											type="radio"
											value={option.value}
											className="accent-primary"
											{...form.register("method", {
												onChange: () => {
													form.setValue(
														"currentPassword",
														"",
													);

													form.clearErrors([
														"currentPassword",
														"root",
													]);
												},
											})}
										/>

										{option.label}
									</label>
								))}
							</fieldset>
						)}

						{/* Verify password-enabled accounts */}
						{method === "password" && (
							<TextField
								id="delete-account-password"
								label="Current password"
								type="password"
								autoComplete="current-password"
								placeholder="Enter your current password"
								readOnly={busy}
								error={errors.currentPassword?.message}
								{...form.register("currentPassword")}
							/>
						)}

						{/* Explain Google account verification */}
						{method === "google.com" && (
							<p className="text-sm text-muted-foreground">
								You will be asked to verify your existing Google
								account.
							</p>
						)}

						{/* Prevent deletion after a session change */}
						{sessionChanged && (
							<p
								role="alert"
								className="text-sm text-destructive">
								Authentication session changed. Close this
								dialog and sign in again.
							</p>
						)}

						{/* Display form-level authentication or API errors */}
						{errors.root && (
							<p
								role="alert"
								className="text-sm text-destructive">
								{errors.root.message}
							</p>
						)}

						<AlertDialogFooter>
							{/* Prevent closing during verification or deletion */}
							<AlertDialogCancel
								type="button"
								disabled={busy}>
								Cancel
							</AlertDialogCancel>

							{/* Submit the verified deletion request */}
							<Button
								type="submit"
								variant="destructive"
								disabled={busy || sessionChanged}>
								{busy && (
									<SpinnerIcon
										aria-hidden="true"
										className="size-4 animate-spin"
									/>
								)}

								{phase === "verifying"
									? "Verifying..."
									: phase === "deleting"
										? "Deleting..."
										: "Verify and delete"}
							</Button>
						</AlertDialogFooter>
					</form>
				</AlertDialogContent>
			)}
		</AlertDialog>
	);
}
