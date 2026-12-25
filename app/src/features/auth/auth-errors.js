import { FirebaseError } from "firebase/app";

import { isApiError } from "@/lib/api/api-error";

// User-friendly Firebase authentication error messages.
const AUTH_ERROR_MESSAGES = {
	"auth/invalid-credential": "Invalid email or password.",

	"auth/wrong-password": "Invalid email or password.",

	"auth/user-not-found": "Invalid email or password.",

	"auth/invalid-email": "Please enter a valid email address.",

	"auth/email-already-in-use":
		"Unable to create an account. Try signing in instead.",

	"auth/weak-password": "Please choose a stronger password.",

	"auth/password-does-not-meet-requirements":
		"Your password does not meet the password requirements.",

	"auth/too-many-requests": "Too many attempts. Please try again later.",

	"auth/network-request-failed":
		"Network connection failed. Please try again.",

	"auth/user-disabled": "Unable to sign in. Please contact support.",

	"auth/operation-not-allowed":
		"This sign-in method is currently unavailable.",

	"auth/popup-closed-by-user": "Google sign-in was cancelled.",

	"auth/popup-blocked": "Please allow pop-ups in your browser and try again.",

	"auth/cancelled-popup-request":
		"Another sign-in request is already in progress.",

	"auth/unauthorized-domain":
		"Google sign-in is unavailable on this website.",

	"auth/account-exists-with-different-credential":
		"Please sign in using your original authentication method.",
};

// Map API errors to the corresponding form fields.
export function applyApiError(error, setError) {
	// Handle unexpected non-API failures.
	if (!isApiError(error)) {
		setError("root", {
			message: "Could not reach the server. Try again.",
		});

		return;
	}

	// Resolve server-side field validation errors.
	const fields = Object.entries(error.fieldErrors);

	// Display a general error when no field errors exist.
	if (fields.length === 0) {
		setError("root", {
			message: error.message,
		});
	}

	// Display the first validation error for each field.
	for (const [name, messages] of fields) {
		setError(name, {
			message: messages[0],
		});
	}
}

// Map Firebase and API errors to authentication forms.
export function applyAuthError(error, setError) {
	// Preserve the existing API error handling.
	if (isApiError(error)) {
		applyApiError(error, setError);

		return;
	}

	// Handle Firebase Authentication errors.
	if (error instanceof FirebaseError && error.code.startsWith("auth/")) {
		const message =
			AUTH_ERROR_MESSAGES[error.code] ??
			"Authentication failed. Please try again.";

		const field =
			error.code === "auth/invalid-email"
				? "email"
				: error.code === "auth/weak-password" ||
					  error.code === "auth/password-does-not-meet-requirements"
					? "password"
					: "root";

		setError(field, {
			type: "server",
			message,
		});

		return;
	}

	// Avoid exposing unexpected internal errors.
	setError("root", {
		type: "server",
		message: "Something went wrong. Please try again.",
	});
}
