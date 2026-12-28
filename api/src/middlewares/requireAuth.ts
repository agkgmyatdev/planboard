import type { Request, Response, NextFunction } from "express";
import type { DecodedIdToken } from "firebase-admin/auth";

import { env } from "../config/env.js";

import { firebaseAdminAuth } from "../lib/firebase-admin.js";
import { syncFirebaseUser } from "../services/user/syncFirebaseUser.js";
import { isFirebaseAuthError } from "../lib/auth/firebase-errors.js";
import { assertRecentAuthentication } from "../lib/auth/recent-auth.js";
import { createHttpError } from "../lib/errors/httpError.js";
import { performance } from "node:perf_hooks";

// Verify a Firebase identity without provisioning a PlanBoard account.
async function verifyFirebaseIdentity(req: Request): Promise<DecodedIdToken> {
	// Extract the Firebase ID token.
	const header = req.headers.authorization ?? "";

	const token = /^Bearer\s+(\S+)$/i.exec(header)?.[1];

	// Reject requests without authentication credentials.
	if (!token) {
		throw createHttpError(401, "Authentication required");
	}

	let decodedToken: DecodedIdToken;

	try {
		// Verify the ID token and check for token revocation.
		decodedToken = await firebaseAdminAuth.verifyIdToken(token, true);
	} catch (error) {
		// Handle invalid, expired, or revoked tokens.
		if (isFirebaseAuthError(error)) {
			throw createHttpError(401, "Invalid or expired session");
		}

		// Emit sanitized diagnostics only in production.
		if (env.NODE_ENV === "production") {
			const errorCode =
				typeof error === "object" &&
				error !== null &&
				"code" in error &&
				typeof error.code === "string"
					? error.code
					: "unknown";

			// Allow only recognized diagnostic codes.
			const allowedCodes = new Set([
				"app/invalid-credential",
				"auth/invalid-credential",
				"auth/insufficient-permission",
				"auth/internal-error",
				"auth/project-not-found",
				"auth/network-request-failed",
				"app/network-error",
				"app/network-timeout",
				"ENOENT",
				"EACCES",
				"ENOTFOUND",
				"ETIMEDOUT",
				"ECONNREFUSED",
				"ECONNRESET",
			]);

			// Never log raw Firebase error details.
			console.error("Firebase identity verification failed", {
				code: allowedCodes.has(errorCode) ? errorCode : "unknown",
			});
		}

		// Preserve the existing safe public error response.
		throw createHttpError(
			503,
			"Authentication service is temporarily unavailable",
		);
	}

	// Allow only supported sign-in providers.
	const provider = decodedToken.firebase.sign_in_provider;

	if (provider !== "password" && provider !== "google.com") {
		throw createHttpError(403, "Unsupported sign-in provider");
	}

	// Require a valid email address.
	if (!decodedToken.email?.trim()) {
		throw createHttpError(403, "Email address is required");
	}

	// Require a verified email address.
	if (decodedToken.email_verified !== true) {
		throw createHttpError(403, "Please verify your email address");
	}

	return decodedToken;
}

// Protect normal API routes and synchronize the local account.
export async function requireAuth(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	// Measure authentication without recording identity or token data.
	const startedAt = performance.now();

	let verifiedAt: number | undefined;

	let outcome: "success" | "error" = "error";

	try {
		// Verify the Firebase identity and record completion time.
		const decodedToken = await verifyFirebaseIdentity(req);

		verifiedAt = performance.now();

		// Use the read fast path only for safe HTTP methods.
		const user = await syncFirebaseUser(decodedToken, {
			allowReadFastPath: req.method === "GET" || req.method === "HEAD",
		});

		// Store verified authentication context.
		res.locals.firebaseUid = decodedToken.uid;
		res.locals.userId = user.id;
		res.locals.user = user;

		outcome = "success";
	} finally {
		// Emit only aggregate timings during development.
		if (env.NODE_ENV === "development") {
			const finishedAt = performance.now();

			console.info("API auth timing", {
				firebaseMs: Math.round((verifiedAt ?? finishedAt) - startedAt),

				accountSyncMs:
					verifiedAt === undefined
						? null
						: Math.round(finishedAt - verifiedAt),

				totalMs: Math.round(finishedAt - startedAt),

				outcome,
			});
		}
	}

	// Continue only after successful authentication.
	next();
}

// Protect sensitive operations without recreating local accounts.
export async function requireRecentAuth(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const decodedToken = await verifyFirebaseIdentity(req);

	// Check the original authentication time.
	assertRecentAuthentication(decodedToken.auth_time);

	// Trust only the UID from the verified Firebase token.
	res.locals.firebaseUid = decodedToken.uid;

	next();
}

// Read the authenticated internal user ID.
export function getAuthUserId(res: Response): string {
	const userId = res.locals.userId;

	if (typeof userId !== "string" || !userId) {
		throw createHttpError(500, "Authentication context is missing");
	}

	return userId;
}

// Read the verified Firebase UID for sensitive operations.
export function getAuthFirebaseUid(res: Response): string {
	const firebaseUid = res.locals.firebaseUid;

	if (typeof firebaseUid !== "string" || !firebaseUid) {
		throw createHttpError(500, "Authentication context is missing");
	}

	return firebaseUid;
}
