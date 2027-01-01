import {
	EmailAuthProvider,
	reauthenticateWithCredential,
	reauthenticateWithPopup,
} from "firebase/auth";

import { FirebaseError } from "firebase/app";

import { auth, googleProvider } from "@/lib/firebase";
import { createApiError } from "@/lib/api/api-error";
import { assertGooglePopupAvailable } from "@/features/auth/google-popup-policy";

import { deleteAccountPasswordSchema } from "./settings-schemas";

// Ensure the selected identity and authentication provider are still valid.
function assertDeletionUser(user, providerId) {
	if (!user || auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed.");
	}

	if (!user.email || !user.emailVerified) {
		throw createApiError(403, "Please verify your email address first.");
	}

	const hasProvider = user.providerData.some(
		(provider) => provider.providerId === providerId,
	);

	if (!hasProvider) {
		throw createApiError(
			403,
			"This authentication method is not linked to your account.",
		);
	}
}

// Confirm the returned identity before allowing the deletion request.
function confirmReauthentication(user, result, providerId) {
	assertDeletionUser(user, providerId);

	if (result.user.uid !== user.uid) {
		throw createApiError(403, "Authentication did not match your account.");
	}

	return user;
}

// Reauthenticate the explicitly confirmed account using its password.
export async function reauthenticateDeletionWithPassword(
	user,
	currentPassword,
) {
	assertDeletionUser(user, "password");

	// Require the existing password without trimming or changing it.
	const result = deleteAccountPasswordSchema.safeParse({
		currentPassword,
	});

	if (!result.success) {
		throw createApiError(400, "Current password is required.", {
			currentPassword: ["Current password is required."],
		});
	}

	const credential = EmailAuthProvider.credential(
		user.email,
		result.data.currentPassword,
	);

	let verified;

	try {
		// Verify the password against the existing Firebase account.
		verified = await reauthenticateWithCredential(user, credential);
	} catch (error) {
		// Map incorrect credentials to the password input.
		if (
			error instanceof FirebaseError &&
			(error.code === "auth/invalid-credential" ||
				error.code === "auth/wrong-password")
		) {
			throw createApiError(400, "Current password is incorrect.", {
				currentPassword: ["Current password is incorrect."],
			});
		}

		throw error;
	}

	return confirmReauthentication(user, verified, "password");
}

// Reauthenticate the explicitly confirmed account using Google.
export async function reauthenticateDeletionWithGoogle(user) {
	// Ensure the current account supports Google authentication.
	assertDeletionUser(user, "google.com");

	// Require a supported browser before reauthentication.
	assertGooglePopupAvailable();

	let verified;

	try {
		// Open the popup directly from the user's verification action.
		verified = await reauthenticateWithPopup(user, googleProvider);
	} catch (error) {
		if (error instanceof FirebaseError) {
			if (error.code === "auth/user-mismatch") {
				throw createApiError(
					403,
					"Please select your current Google account.",
				);
			}

			if (error.code === "auth/popup-closed-by-user") {
				throw createApiError(400, "Google verification was cancelled.");
			}

			if (error.code === "auth/popup-blocked") {
				throw createApiError(
					400,
					"Please allow pop-ups or open PlanBoard in Safari or Chrome.",
				);
			}

			if (error.code === "auth/invalid-credential") {
				throw createApiError(
					400,
					"Google verification failed. Please try again.",
				);
			}
		}

		throw error;
	}

	// Confirm the reauthenticated account before allowing deletion.
	return confirmReauthentication(user, verified, "google.com");
}
