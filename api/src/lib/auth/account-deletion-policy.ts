// Polling and lease settings for durable deletion requests.
export const DELETION_POLL_MS = 30_000;
export const DELETION_LEASE_MS = 120_000;
export const DELETION_BATCH_SIZE = 10;

// Retry with exponential backoff, capped at one hour.
export function getDeletionRetryDelayMs(attempt: number): number {
	const exponent = Math.min(Math.max(attempt - 1, 0), 7);

	return Math.min(30_000 * 2 ** exponent, 3_600_000);
}

// Only an already absent Firebase user counts as successful deletion.
export function isFirebaseUserNotFound(error: unknown): boolean {
	return (
		typeof error === "object" &&
		error !== null &&
		"code" in error &&
		error.code === "auth/user-not-found"
	);
}
