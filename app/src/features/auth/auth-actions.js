import {
	signInWithEmailAndPassword,
	createUserWithEmailAndPassword,
	updateProfile,
	sendEmailVerification,
	signOut,
	validatePassword,
	sendPasswordResetEmail,
	signInWithPopup,
} from "firebase/auth";

import { FirebaseError } from "firebase/app";
import { toast } from "sonner";

import { auth, googleProvider } from "@/lib/firebase";
import { createApiError } from "@/lib/api/api-error";
import { queryClient } from "@/lib/query-client";
import { assertGooglePopupAvailable } from "./google-popup-policy";

import { sessionOptions } from "./session";
import { withVerifiedSession } from "./session-scope";
// Load the same identity-scoped profile used by AuthProvider.
async function startSession(user) {
  // Validate the verified identity even when the profile is cached.
  const profile = await withVerifiedSession(
    user,
    () => auth.currentUser,
    () => queryClient.fetchQuery(sessionOptions(user)),
  );

  // Reject an unavailable profile.
  if (!profile) {
    throw createApiError(401, "Authentication session changed");
  }
}

// Authenticate an existing Firebase user
export async function login(values) {
	const credential = await signInWithEmailAndPassword(
		auth,
		values.email,
		values.password,
	);

	const user = credential.user;

	try {
		// Require a verified email before accessing the workspace
		if (!user.emailVerified) {
			const error = createApiError(
				403,
				"Please verify your email address before signing in.",
			);

			// Identify email verification failures
			error.code = "EMAIL_NOT_VERIFIED";

			throw error;
		}

		// Load the authenticated PlanBoard profile
		await startSession(user);
	} catch (error) {
		// Clear an incomplete session for the original user
		if (auth.currentUser === user) {
			await logout();
		}

		// Forward the error to the login form
		throw error;
	}
}

// Authenticate a user with their Google account.
export async function loginWithGoogle() {
	// Require a supported browser before opening Google authentication.
	assertGooglePopupAvailable();

	// Open the Google authentication popup.
	const credential = await signInWithPopup(auth, googleProvider);

	// Retrieve the authenticated Firebase user.
	const user = credential.user;

	try {
		// Require a verified email address.
		if (!user.emailVerified) {
			throw createApiError(
				403,
				"Please verify your Google email address.",
			);
		}

		// Synchronize the Google user with PlanBoard.
		await startSession(user);
	} catch (error) {
		// Clear the incomplete authentication session.
		if (auth.currentUser === user) {
			await logout();
		}

		// Forward the authentication error to the UI.
		throw error;
	}
}

// Create a Firebase account with email and password
export async function register(values) {
	// Validate the password against the active Firebase policy
	const passwordStatus = await validatePassword(auth, values.password);

	// Reject passwords that do not meet the configured policy
	if (!passwordStatus.isValid) {
		throw createApiError(400, "Password does not meet the requirements.", {
			password: [
				"Enter a password that meets the configured requirements.",
			],
		});
	}

	// Create the Firebase authentication account
	const credential = await createUserWithEmailAndPassword(
		auth,
		values.email,
		values.password,
	);

	const user = credential.user;

	try {
		// Save the user's display name
		await updateProfile(user, {
			displayName: values.name,
		});

		// Send the account verification email
		await sendEmailVerification(user);
	} catch {
		// Handle incomplete account setup
		throw createApiError(
			503,
			"Your account was created, but setup could not be completed. Try logging in to request another verification email.",
		);
	} finally {
		// Require verified users to sign in again
		if (auth.currentUser === user) {
			await logout();
		}
	}

	// Notify the user to check both inbox and spam folders.
	toast.success("Account created successfully", {
		description:
			"Check your inbox to verify your email. If you don't see it, check your spam folder.",
	});
}

// Resend a verification email after confirming account credentials
export async function resendVerification(values) {
	// Authenticate the account before resending verification
	const credential = await signInWithEmailAndPassword(
		auth,
		values.email,
		values.password,
	);

	const user = credential.user;

	try {
		// Avoid sending unnecessary verification messages
		if (user.emailVerified) {
			throw createApiError(
				409,
				"Your email is already verified. Please log in.",
			);
		}

		// Send a fresh verification email
		await sendEmailVerification(user);
	} finally {
		// Clear the temporary authentication session
		if (auth.currentUser === user) {
			await logout();
		}
	}

	// Notify the user after resending the verification email.
	toast.success("Verification email sent", {
		description:
			"Check your inbox or spam folder for the verification link.",
	});
}

// Request a password reset email
export async function resetPassword(values) {
	try {
		// Send the Firebase password reset email
		await sendPasswordResetEmail(auth, values.email);
	} catch (error) {
		// Avoid revealing whether an account exists
		if (
			error instanceof FirebaseError &&
			error.code === "auth/user-not-found"
		) {
			return;
		}

		// Forward unexpected errors to the form
		throw error;
	}
}

// Sign out; AuthProvider observes the change and clears private queries.
export async function logout() {
  await signOut(auth);
}
