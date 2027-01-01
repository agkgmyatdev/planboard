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
import FormErrorAlert from "@/components/FormErrorAlert";
import ResourceStatus from "@/components/ResourceStatus";

import { auth } from "@/lib/firebase";
import { createApiError, isApiError } from "@/lib/api/api-error";

import { useSession } from "@/features/auth/use-session";
import { useAuthOperation } from "@/features/auth/use-auth-operation";
import { applyAuthError } from "@/features/auth/auth-errors";
import { mutationSession } from "@/features/auth/session-scope";

import { useAuthSecurity } from "./use-auth-security";
import { useDeleteAccount } from "./settings-queries";
import { deleteAccountSchema } from "./settings-schemas";

import {
	reauthenticateDeletionWithPassword,
	reauthenticateDeletionWithGoogle,
} from "./account-deletion-actions";

// Confirm account ownership before permanent deletion.
export default function DeleteAccountDialog({ user }) {
	// Resolve the current authentication session.
	const { firebaseUid, sessionId } = useSession();

	const security = useAuthSecurity();

	const mutation = useDeleteAccount();

	// Coordinate sensitive authentication operations.
	const operation = useAuthOperation();

	// Capture the account being deleted.
	const [target, setTarget] = useState(null);

	// Track verification and deletion progress.
	const [phase, setPhase] = useState("idle");

	// Prevent duplicate submissions.
	const submitting = useRef(false);

	// Prevent updates after unmounting.
	const mounted = useRef(false);

	useEffect(() => {
		mounted.current = true;

		return () => {
			mounted.current = false;
		};
	}, []);

	// Initialize the account deletion form.
	const form = useForm({
		defaultValues: {
			confirmation: "",
			method: "password",
			currentPassword: "",
		},
	});

	// Observe the selected authentication method.
	const method = useWatch({
		control: form.control,
		name: "method",
	});

	const { errors } = form.formState;

	const busy = phase !== "idle";

	// Enable deletion only for supported verified accounts.
	const canOpen = Boolean(
		security?.emailVerified && (security.hasPassword || security.hasGoogle),
	);

	// Detect account and authentication generation changes.
	const sessionChanged = Boolean(
		target &&
		(target.uid !== firebaseUid || target.scope.sessionId !== sessionId),
	);

	// Capture the original session when opening the dialog.
	function handleOpenChange(open) {
		// Prevent opening during another authentication operation.
		if (submitting.current || (open && operation.isPending)) {
			return;
		}

		// Clear sensitive values when closing the dialog.
		if (!open) {
			form.reset();

			mutation.reset();

			setTarget(null);

			return;
		}

		const currentUser = auth.currentUser;

		// Capture the original authentication scope.
		const scope = {
			uid: firebaseUid,
			sessionId,
		};

		// Ensure the displayed account matches the active session.
		if (
			!canOpen ||
			!mutationSession.isActive(scope, currentUser) ||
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

		// Resolve available reauthentication providers.
		const providers = currentUser.providerData.map(
			(provider) => provider.providerId,
		);

		const hasPassword = providers.includes("password");

		const hasGoogle = providers.includes("google.com");

		// Reject unsupported or unverified accounts.
		if (!currentUser.emailVerified || (!hasPassword && !hasGoogle)) {
			toast.error("Account verification is unavailable.");

			return;
		}

		// Select an available authentication method.
		form.reset({
			confirmation: "",

			method: hasPassword ? "password" : "google.com",

			currentPassword: "",
		});

		mutation.reset();

		// Preserve the exact account and session being confirmed.
		setTarget({
			user: currentUser,
			uid: currentUser.uid,
			scope,
			email: currentUser.email,
			hasPassword,
			hasGoogle,
		});
	}

	// Reauthenticate the original account before deletion.
	function handleSubmit(event) {
		event.preventDefault();

		// Prevent duplicate and overlapping authentication operations.
		if (submitting.current || operation.isPending || !target) {
			return;
		}

		form.clearErrors();

		// Validate synchronously to preserve the Google popup gesture.
		const result = deleteAccountSchema.safeParse(form.getValues());

		// Map validation errors to supported form fields.
		if (!result.success) {
			let firstInvalidField;

			for (const issue of result.error.issues) {
				const field = issue.path[0];

				const name =
					field === "confirmation" || field === "currentPassword"
						? field
						: "root";

				form.setError(name, {
					type: "validation",
					message: issue.message,
				});

				// Focus only a field that is currently rendered.
				if (
					name === "confirmation" ||
					(name === "currentPassword" && method === "password")
				) {
					firstInvalidField ??= name;
				}
			}

			// Move keyboard focus to the first invalid field.
			if (firstInvalidField) {
				form.setFocus(firstInvalidField);
			}

			return;
		}

		// Hold the shared lock through deletion acknowledgement.
		void operation.run("delete-account", () => submitDeletion(result.data));
	}

	// Verify and delete while the shared authentication gate is held.
	async function submitDeletion(values) {
		submitting.current = true;

		setPhase("verifying");

		let deletionStarted = false;

		try {
			// Reject outdated authentication sessions.
			mutationSession.require(target.scope, auth.currentUser);

			// Prevent deletion after an account or provider change.
			if (
				auth.currentUser !== target.user ||
				auth.currentUser.email !== target.email ||
				(values.method === "password" && !target.hasPassword) ||
				(values.method === "google.com" && !target.hasGoogle)
			) {
				throw createApiError(401, "Authentication session changed.");
			}

			// Reauthenticate using the selected sign-in method.
			const verifiedUser =
				values.method === "password"
					? await reauthenticateDeletionWithPassword(
							target.user,
							values.currentPassword,
						)
					: await reauthenticateDeletionWithGoogle(target.user);

			// Stop if the component has unmounted.
			if (!mounted.current) return;

			// Revalidate the original authentication session.
			const originalUser = mutationSession.require(
				target.scope,
				auth.currentUser,
			);

			// Confirm that reauthentication belongs to the original account.
			if (
				verifiedUser !== originalUser ||
				auth.currentUser !== target.user ||
				auth.currentUser.email !== target.email
			) {
				throw createApiError(401, "Authentication session changed.");
			}

			// Clear password values before requesting deletion.
			form.setValue("currentPassword", "");

			setPhase("deleting");

			deletionStarted = true;

			// Submit only non-secret session scope information.
			await mutation.mutateAsync(target.scope);

			// Close the dialog after deletion acknowledgement.
			if (mounted.current) {
				form.reset();

				setTarget(null);
			}
		} catch (error) {
			// Ignore errors belonging to outdated sessions.
			if (
				!mounted.current ||
				!mutationSession.isActive(target.scope, auth.currentUser)
			) {
				return;
			}

			if (deletionStarted) {
				// A lost response does not confirm deletion failure.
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
				// Restrict reauthentication errors to the current password.
				applyAuthError(
					error,

					(field, options) => {
						form.setError(
							field === "currentPassword" ? field : "root",

							options,
						);
					},

					["currentPassword"],
				);
			}
		} finally {
			// Release the local submission lock.
			submitting.current = false;

			if (mounted.current) {
				// Clear sensitive values after every attempt.
				form.setValue("currentPassword", "");

				setPhase("idle");
			}
		}
	}

	
	return (
		<AlertDialog
			open={Boolean(target)}
			onOpenChange={handleOpenChange}>
			{/* Open the account deletion dialog. */}
			<AlertDialogTrigger asChild>
				<Button
					type="button"
					variant="destructive"
					className="min-h-11 w-full rounded-lg px-4 whitespace-normal shadow-none @lg/danger-zone:w-auto"
					disabled={
						!canOpen ||
						busy ||
						operation.isPending
					}>
					<TrashIcon aria-hidden="true" />
					Delete account
				</Button>
			</AlertDialogTrigger>

			{target && (
				<AlertDialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] min-w-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-4 shadow-lg ring-0 data-[size=default]:sm:max-w-md sm:p-5">
					{/* Display the destructive action heading. */}
					<AlertDialogHeader className="flex min-w-0 flex-col items-start gap-2 text-left">
						{/* Display a semantic destructive action icon. */}
						<div
							aria-hidden="true"
							className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
							<TrashIcon className="size-5" />
						</div>

						<AlertDialogTitle className="wrap-anywhere text-lg font-semibold tracking-tight">
							Delete your account?
						</AlertDialogTitle>

						<AlertDialogDescription className="wrap-anywhere text-left text-sm leading-relaxed text-muted-foreground">
							Your account, projects and tasks will be permanently
							deleted. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>

					{/* Announce verification and deletion progress. */}
					<ResourceStatus
						message={
							phase === "verifying"
								? "Verifying your identity..."
								: phase === "deleting"
									? "Deleting your account..."
									: ""
						}
					/>

					<form
						onSubmit={handleSubmit}
						noValidate
						aria-busy={busy}
						className="flex min-w-0 flex-col gap-4">
						{/* Display the exact account being deleted. */}
						<div className="min-w-0 space-y-1 rounded-lg border border-border bg-muted/40 p-3">
							<p className="text-xs text-muted-foreground">
								Account to delete
							</p>

							<p className="wrap-anywhere text-sm font-semibold text-foreground">
								{target.email}
							</p>
						</div>

						{/* Require explicit deletion confirmation. */}
						<TextField
							id="delete-account-confirmation"
							label="Type DELETE to confirm"
							type="text"
							required
							placeholder="DELETE"
							autoComplete="off"
							readOnly={busy}
							error={errors.confirmation?.message}
							className="min-w-0 rounded-lg shadow-none"
							{...form.register("confirmation")}
						/>

						{/* Show provider selection when both are linked. */}
						{target.hasPassword &&
							target.hasGoogle && (
								<fieldset
									disabled={busy}
									className="min-w-0 space-y-2">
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
											className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm has-checked:border-foreground has-checked:bg-muted/40 hover:bg-muted/40 has-disabled:cursor-not-allowed has-disabled:opacity-50">
											<input
												type="radio"
												required
												value={option.value}
												className="size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
												{...form.register(
													"method",
													{
														onChange: () => {
															// Clear passwords when switching providers.
															form.setValue(
																"currentPassword",
																"",
															);

															form.clearErrors([
																"currentPassword",
																"root",
															]);
														},
													},
												)}
											/>

											<span className="min-w-0 wrap-break-word">
												{option.label}
											</span>
										</label>
									))}
								</fieldset>
							)}

						{/* Require a password only for password verification. */}
						{method === "password" && (
							<TextField
								id="delete-account-password"
								label="Current password"
								type="password"
								required
								autoComplete="current-password"
								placeholder="Enter your current password"
								readOnly={busy}
								error={errors.currentPassword?.message}
								className="min-w-0 rounded-lg shadow-none"
								{...form.register("currentPassword")}
							/>
						)}

						{/* Explain Google account verification. */}
						{method === "google.com" && (
							<p
								id="delete-account-google-hint"
								className="wrap-break-word rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
								You will be asked to verify your existing Google
								account.
							</p>
						)}

						{/* Prevent deletion after a session change. */}
						{sessionChanged && (
							<p
								role="alert"
								className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm leading-relaxed text-destructive">
								Authentication session changed. Close this
								dialog and sign in again.
							</p>
						)}

						{/* Announce sanitized account deletion failures. */}
						<FormErrorAlert
							message={errors.root?.message}
							isPending={busy}
							className="rounded-lg border border-destructive/20 bg-destructive/5 p-3"
						/>

						{/* Display responsive confirmation actions. */}
						<AlertDialogFooter className="min-w-0 border-t border-border pt-3">
							{/* Prevent cancellation during an active request. */}
							<AlertDialogCancel
								type="button"
								className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
								disabled={busy}>
								Cancel
							</AlertDialogCancel>

							{/* Submit the confirmed deletion request. */}
							<Button
								type="submit"
								aria-describedby={
									method === "google.com"
										? "delete-account-google-hint"
										: undefined
								}
								variant="destructive"
								className="min-h-11 rounded-lg px-4 whitespace-normal shadow-none"
								disabled={
									busy ||
									operation.isPending ||
									sessionChanged
								}>
								{busy && (
									<SpinnerIcon
										aria-hidden="true"
										className="size-4 shrink-0 animate-spin"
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

