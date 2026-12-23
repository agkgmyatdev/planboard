import type { Request, Response, NextFunction } from "express";
import type { DecodedIdToken } from "firebase-admin/auth";

import { env } from "../config/env.js";

import { firebaseAdminAuth } from "../lib/firebase-admin.js";
import { syncFirebaseUser } from "../services/user/syncFirebaseUser.js";
import { isFirebaseAuthError } from "../lib/auth/firebase-errors.js";
import { createHttpError } from "../lib/errors/httpError.js";

// Protect API routes using Firebase Authentication
export async function requireAuth(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	// Extract the Firebase ID token from the authorization header
	const header = req.headers.authorization ?? "";
	const token = /^Bearer\s+(\S+)$/i.exec(header)?.[1];

	// Reject requests without valid authorization credentials
	if (!token) {
		res.status(401).json({
			message: "Authentication required",
		});
		return;
	}

	// Store the verified Firebase token claims
	let decodedToken: DecodedIdToken;

	try {
		// Verify the ID token and check for token revocation
		decodedToken = await firebaseAdminAuth.verifyIdToken(token, true);
	} catch (error) {
		// Log the Firebase error code for local debugging
		if (
			env.NODE_ENV === "development" &&
			typeof error === "object" &&
			error !== null &&
			"code" in error
		) {
			console.error("Firebase verification error:", error.code);
		}
		// Handle invalid, expired, or revoked tokens
		if (isFirebaseAuthError(error)) {
			res.status(401).json({
				message: "Invalid or expired session",
			});
			return;
		}

		// Handle unexpected authentication service failures
		throw createHttpError(
			503,
			"Authentication service is temporarily unavailable",
		);
	}

	// Allow only supported authentication providers
	const provider = decodedToken.firebase.sign_in_provider;

	if (provider !== "password" && provider !== "google.com") {
		throw createHttpError(403, "Unsupported sign-in provider");
	}

	// Synchronize the Firebase identity with the local database
	const user = await syncFirebaseUser(decodedToken);

	// Store the internal database user ID for downstream controllers
	res.locals.userId = user.id;

	// Make the synchronized user available to the current request
	res.locals.user = user;

	// Continue to the protected route
	next();
}

// Read the authenticated internal user ID from the request
export function getAuthUserId(res: Response): string {
	const userId = res.locals.userId;

	// Prevent controllers from running without authentication context
	if (typeof userId !== "string" || !userId) {
		throw createHttpError(500, "Authentication context is missing");
	}

	return userId;
}
