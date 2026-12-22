import { FirebaseError } from "firebase/app";
import { isApiError } from "@/lib/api/api-error";
import { applyApiError } from "./apply-api-error";

// User-friendly messages for Firebase authentication errors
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
};

// Display Firebase and API errors in authentication forms
export function applyAuthError(error, setError) {
	// Preserve existing backend API error handling
	if (isApiError(error)) {
		applyApiError(error, setError);
		return;
	}
	// Handle authentication errors from the Firebase SDK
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
	// Handle unexpected failures without exposing internal details
	setError("root", {
		type: "server",
		message: "Something went wrong. Please try again.",
	});
}
