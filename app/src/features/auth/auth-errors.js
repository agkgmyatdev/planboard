import { FirebaseError } from "firebase/app";

import { isApiError } from "../../lib/api/api-error.js";
import { GOOGLE_BROWSER_MESSAGE } from "./google-popup-policy.js";

// Map Firebase error codes to user-friendly messages.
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

	"auth/operation-not-supported-in-this-environment": GOOGLE_BROWSER_MESSAGE,

	"auth/web-storage-unsupported":
		"Browser storage is unavailable. Open PlanBoard in Safari or Chrome and try again.",

	"auth/popup-closed-by-user": "Google sign-in was cancelled.",

	"auth/popup-blocked":
		"Please allow pop-ups or open PlanBoard in Safari or Chrome.",

	"auth/cancelled-popup-request":
		"Another sign-in request is already in progress.",

	"auth/unauthorized-domain":
		"Google sign-in is unavailable on this website.",

	"auth/user-mismatch": "Please select your current Google account.",

	"auth/account-exists-with-different-credential":
		"Please sign in using your original authentication method.",
};

// Map errors only to fields registered by the current form.
export function applyApiError(error, setError, allowedFields = []) {
	// Handle unexpected non-application errors.
	if (!isApiError(error)) {
		setError("root", {
			type: "server",
			message: "Could not complete the request. Please try again.",
		});

		return;
	}

	// Track whether any error was mapped to a supported field.
	let mapped = false;

	for (const [field, messages] of Object.entries(error.fieldErrors)) {
		// Reject unknown fields and malformed error messages.
		if (
			!allowedFields.includes(field) ||
			!Array.isArray(messages) ||
			typeof messages[0] !== "string" ||
			!messages[0]
		) {
			continue;
		}

		// Map the safe validation message to the allowed field.
		setError(field, {
			type: "server",
			message: messages[0],
		});

		mapped = true;
	}

	// Preserve a visible form-level error when no field matches.
	if (!mapped) {
		setError("root", {
			type: "server",
			message: error.message,
		});
	}
}

// Map Firebase and application errors to safe messages.
export function applyAuthError(error, setError, allowedFields = []) {
	// Handle trusted application errors.
	if (isApiError(error)) {
		applyApiError(error, setError, allowedFields);

		return;
	}

	// Handle Firebase Authentication errors.
	if (error instanceof FirebaseError && error.code.startsWith("auth/")) {
		// Never expose raw Firebase messages or customData.
		const message = Object.hasOwn(AUTH_ERROR_MESSAGES, error.code)
			? AUTH_ERROR_MESSAGES[error.code]
			: "Authentication failed. Please try again.";

		// Default to a form-level error.
		let field = "root";

		// Map invalid email errors to the email field.
		if (error.code === "auth/invalid-email") {
			field = "email";
		} else if (
			error.code === "auth/weak-password" ||
			error.code === "auth/password-does-not-meet-requirements"
		) {
			// Support both authentication and settings forms.
			field = allowedFields.includes("newPassword")
				? "newPassword"
				: "password";
		}

		// Only map errors to supported form fields.
		setError(allowedFields.includes(field) ? field : "root", {
			type: "server",
			message,
		});

		return;
	}

	// Avoid exposing unexpected errors.
	setError("root", {
		type: "server",
		message: "Something went wrong. Please try again.",
	});
}
