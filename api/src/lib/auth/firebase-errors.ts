// Firebase errors that indicate invalid authentication credentials
const AUTH_ERROR_CODES = new Set([
	"auth/argument-error",
	"auth/invalid-argument",
	"auth/invalid-id-token",
	"auth/id-token-expired",
	"auth/id-token-revoked",
	"auth/user-disabled",
	"auth/user-not-found",
]);

// Identify authentication errors returned by Firebase Admin
export function isFirebaseAuthError(error: unknown): boolean {
	if (typeof error !== "object" || error === null || !("code" in error)) {
		return false;
	}
	return typeof error.code === "string" && AUTH_ERROR_CODES.has(error.code);
}
