import { rateLimit } from "express-rate-limit";

import { getAuthFirebaseUid } from "./requireAuth.js";

// Share the public response format across all limiters.
const sharedOptions = {
	standardHeaders: "draft-8",
	legacyHeaders: false,
	message: {
		message: "Too many requests. Try again later.",
	},
} as const;

// Apply a broad IP limit before authentication and body parsing.
export const ipRateLimiter = rateLimit({
	...sharedOptions,

	identifier: "ip-api",

	windowMs: 60_000,

	limit: 300,

	ipv6Subnet: 56,
});

// Limit normal API requests by verified Firebase identity.
export const userRateLimiter = rateLimit({
	...sharedOptions,

	identifier: "user-api",

	windowMs: 60_000,

	limit: 120,

	keyGenerator: (_req, res) => getAuthFirebaseUid(res),
});

// Apply a separate, stricter limit to account deletion attempts.
export const accountDeletionRateLimiter = rateLimit({
	...sharedOptions,

	identifier: "account-deletion",

	windowMs: 15 * 60_000,

	limit: 5,

	keyGenerator: (_req, res) => getAuthFirebaseUid(res),
});
