import {
	EmailAuthProvider,
	reauthenticateWithCredential,
	reauthenticateWithPopup,
	linkWithCredential,
	validatePassword,
	updatePassword,
} from "firebase/auth";

import { FirebaseError } from "firebase/app";

import { auth, googleProvider } from "@/lib/firebase";
import { createApiError } from "@/lib/api/api-error";
import { mutationSession } from "@/features/auth/session-scope";
import { assertGooglePopupAvailable } from "@/features/auth/google-popup-policy";

// Ensure the original authentication session remains active.
function assertCurrentUser(scope, user) {
	mutationSession.require(scope, auth.currentUser);

	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed.");
	}
}

// Change the authenticated user's password.
export async function changePassword(scope, values) {
	// Retrieve the Firebase user from the original session.
	const user = mutationSession.require(scope, auth.currentUser);

	// Require an authenticated user with an email address.
	if (!user?.email) {
		throw createApiError(401, "Authentication required.");
	}

	// Check whether the account supports password authentication.
	const hasPassword = user.providerData.some(
		(provider) => provider.providerId === "password",
	);

	// Prevent password changes for Google-only accounts.
	if (!hasPassword) {
		throw createApiError(
			403,
			"Password authentication is not available for this account.",
		);
	}

	// Validate the new password against the Firebase password policy.
	const passwordStatus = await validatePassword(auth, values.newPassword);

	// Ensure the original session remains active.
	assertCurrentUser(scope, user);

	// Reject passwords that do not satisfy the configured policy.
	if (!passwordStatus.isValid) {
		throw createApiError(400, "Password does not meet the requirements.", {
			newPassword: [
				"Enter a password that meets the configured requirements.",
			],
		});
	}

	// Create credentials using the current email and password.
	const credential = EmailAuthProvider.credential(
		user.email,
		values.currentPassword,
	);

	try {
		// Verify the user's current password.
		await reauthenticateWithCredential(user, credential);
	} catch (error) {
		// Map invalid credentials to the current password field.
		if (
			error instanceof FirebaseError &&
			(error.code === "auth/invalid-credential" ||
				error.code === "auth/wrong-password")
		) {
			throw createApiError(400, "Current password is incorrect.", {
				currentPassword: ["Current password is incorrect."],
			});
		}

		// Forward unexpected authentication errors.
		throw error;
	}

	// Revalidate the session after reauthentication.
	assertCurrentUser(scope, user);

	try {
		// Update the password in Firebase Authentication.
		await updatePassword(user, values.newPassword);

		// Reject results belonging to an outdated session.
		assertCurrentUser(scope, user);
	} catch (error) {
		// Map password policy errors to the new password field.
		if (
			error instanceof FirebaseError &&
			(error.code === "auth/weak-password" ||
				error.code === "auth/password-does-not-meet-requirements")
		) {
			throw createApiError(
				400,
				"Password does not meet the requirements.",
				{
					newPassword: [
						"Please choose a password that meets the requirements.",
					],
				},
			);
		}

		// Forward unexpected password update errors.
		throw error;
	}
}

// Ensure the account is eligible for password setup.
function assertPasswordSetupAvailable(user) {
	// Require an authenticated user with an email address.
	if (!user?.email) {
		throw createApiError(401, "Authentication required.");
	}

	// Require a verified email address.
	if (!user.emailVerified) {
		throw createApiError(403, "Please verify your email address first.");
	}

	// Check whether Google authentication is available.
	const hasGoogle = user.providerData.some(
		(provider) => provider.providerId === "google.com",
	);

	// Check whether password authentication already exists.
	const hasPassword = user.providerData.some(
		(provider) => provider.providerId === "password",
	);

	// Prevent unsupported accounts from setting a password.
	if (!hasGoogle) {
		throw createApiError(403, "Google authentication is required.");
	}

	// Prevent overwriting an existing password.
	if (hasPassword) {
		throw createApiError(
			409,
			"This account already has password authentication.",
		);
	}
}

// Add password authentication to an existing Google account.
export async function setPassword(scope, values) {
	// Retrieve the Firebase user from the original session.
	const user = mutationSession.require(scope, auth.currentUser);

	// Ensure the account is eligible for password setup.
	assertPasswordSetupAvailable(user);

	// Require a supported browser for Google reauthentication.
	assertGooglePopupAvailable();

	try {
		// Reauthenticate using the existing Google account.
		await reauthenticateWithPopup(user, googleProvider);
	} catch (error) {
		// Reject authentication with a different Google account.
		if (
			error instanceof FirebaseError &&
			error.code === "auth/user-mismatch"
		) {
			throw createApiError(
				403,
				"Please select your current Google account.",
			);
		}

		// Forward unexpected authentication errors.
		throw error;
	}

	// Ensure the original session remains active.
	assertCurrentUser(scope, user);

	// Recheck eligibility after Google reauthentication.
	assertPasswordSetupAvailable(user);

	// Validate the new password against the Firebase password policy.
	const passwordStatus = await validatePassword(auth, values.newPassword);

	// Ensure the original session remains active.
	assertCurrentUser(scope, user);

	// Reject passwords that do not meet the configured policy.
	if (!passwordStatus.isValid) {
		throw createApiError(400, "Password does not meet the requirements.", {
			newPassword: [
				"Please choose a password that meets the requirements.",
			],
		});
	}

	// Recheck eligibility immediately before linking credentials.
	assertPasswordSetupAvailable(user);

	// Create credentials using the existing account email.
	const credential = EmailAuthProvider.credential(
		user.email,
		values.newPassword,
	);

	try {
		// Link password authentication to the existing account.
		await linkWithCredential(user, credential);

		// Reject results belonging to an outdated session.
		assertCurrentUser(scope, user);
	} catch (error) {
		if (error instanceof FirebaseError) {
			// Prevent duplicate or conflicting authentication providers.
			if (
				error.code === "auth/provider-already-linked" ||
				error.code === "auth/email-already-in-use" ||
				error.code === "auth/credential-already-in-use"
			) {
				throw createApiError(
					409,
					"These credentials cannot be linked to your account.",
				);
			}

			// Map password policy errors to the new password field.
			if (
				error.code === "auth/weak-password" ||
				error.code === "auth/password-does-not-meet-requirements"
			) {
				throw createApiError(
					400,
					"Password does not meet the requirements.",
					{
						newPassword: ["Please choose a stronger password."],
					},
				);
			}
		}

		// Forward unexpected account linking errors.
		throw error;
	}
}
