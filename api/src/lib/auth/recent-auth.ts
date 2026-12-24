import { createHttpError } from "../errors/httpError.js";

// Require authentication within the last five minutes
export const RECENT_AUTH_MAX_AGE_SECONDS = 5 * 60;

// Check the original authentication time, not the token issue time
export function assertRecentAuthentication(
	authTime: number,
	nowSeconds = Math.floor(Date.now() / 1000),
): void {
	// Calculate the age of the authentication session
	const age = nowSeconds - authTime;

	// Reject invalid, future, or outdated authentication times
	if (
		!Number.isSafeInteger(authTime) ||
		authTime <= 0 ||
		age < 0 ||
		age > RECENT_AUTH_MAX_AGE_SECONDS
	) {
		throw createHttpError(403, "Recent authentication required");
	}
}
