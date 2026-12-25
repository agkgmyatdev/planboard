import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { onIdTokenChanged } from "firebase/auth";
import { toast } from "sonner";

import { auth } from "@/lib/firebase";

import { useSession } from "@/features/auth/use-session";
import { useAuthOperation } from "@/features/auth/use-auth-operation";
import { mutationSession } from "@/features/auth/session-scope";
import { applyAuthError } from "@/features/auth/auth-errors";

// Read Firebase account security information.
export function useAuthSecurity() {
	const [security, setSecurity] = useState(undefined);

	useEffect(() => {
		const unsubscribe = onIdTokenChanged(auth, (user) => {
			// Ignore notifications from an outdated identity.
			if (user !== auth.currentUser) return;

			// Clear security information after sign-out.
			if (!user) {
				setSecurity(null);
				return;
			}

			// Collect linked authentication providers.
			const providers = user.providerData.map(
				(provider) => provider.providerId,
			);

			// Store only the necessary security information.
			setSecurity({
				uid: user.uid,
				emailVerified: user.emailVerified,
				hasPassword: providers.includes("password"),
				hasGoogle: providers.includes("google.com"),
			});
		});

		// Remove the authentication listener on unmount.
		return unsubscribe;
	}, []);

	return security;
}

// Share password form validation, locking and cleanup.
export function usePasswordForm({
	schema,
	defaultValues,
	name,
	action,
	successMessage,
}) {
	// Resolve the current authentication session.
	const { firebaseUid, sessionId } = useSession();

	// Reuse the shared authentication operation gate.
	const operation = useAuthOperation();

	// Initialize the password form.
	const form = useForm({ defaultValues });

	// Subscribe to form validation errors.
	const { errors } = form.formState;

	// Restrict error mapping to known form fields.
	function setError(field, message) {
		const target = field === "password" ? "newPassword" : field;

		form.setError(Object.hasOwn(defaultValues, target) ? target : "root", {
			message,
		});
	}

	// Handle password form submission.
	function onSubmit(event) {
		event.preventDefault();

		// Prevent overlapping authentication operations.
		if (operation.isPending) return;

		// Clear previous validation errors.
		form.clearErrors();

		// Validate synchronously before opening a Google popup.
		const result = schema.safeParse(form.getValues());

		// Map validation errors to known form fields.
		if (!result.success) {
			for (const issue of result.error.issues) {
				setError(issue.path[0], issue.message);
			}

			return;
		}

		// Capture the authentication session associated with the form.
		const scope = {
			uid: firebaseUid,
			sessionId,
		};

		// Check whether the original session remains active.
		const isActive = () =>
			mutationSession.isActive(scope, auth.currentUser);

		// Execute directly without caching password credentials.
		void operation.run(name, () => action(scope, result.data), {
			onSuccess: () => {
				// Display success only for the original session.
				if (isActive()) {
					toast.success(successMessage);
				}
			},

			onError: (error) => {
				// Ignore errors belonging to an outdated session.
				if (!isActive()) return;

				// Map authentication errors to the password form.
				applyAuthError(error, (field, options) => {
					setError(field, options.message);
				});
			},

			onFinally: () => {
				// Clear passwords while preserving error messages.
				form.reset(undefined, {
					keepErrors: true,
				});
			},
		});
	}

	// Expose the shared password form state.
	return {
		form,
		errors,
		isSubmitting: operation.isPending,
		onSubmit,
	};
}
