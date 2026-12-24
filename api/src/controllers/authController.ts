import type { Response, Request } from "express";

import { env } from "../config/env.js";
import { createHttpError } from "../lib/errors/httpError.js";

import {
	getAuthUserId,
	getAuthFirebaseUid,
} from "../middlewares/requireAuth.js";

import { updateUserProfile } from "../services/user/updateProfile.js";
import { deleteAccount } from "../services/user/deleteAccount.js";

// Return the currently authenticated PlanBoard user
export function me(_req: Request, res: Response): void {
	// Read the synchronized user from the authentication middleware
	const user = res.locals.user;

	// Ensure the authenticated user context is available
	if (!user) {
		throw createHttpError(500, "Authentication context is missing");
	}

	// Return the authenticated user's public profile
	res.status(200).json({ user });
}

// Update the currently authenticated user's profile
export async function updateMe(req: Request, res: Response): Promise<void> {
	// Resolve the authenticated internal user ID
	const userId = getAuthUserId(res);

	// Update the validated profile information
	const user = await updateUserProfile(userId, req.body);

	// Return the updated public user profile
	res.status(200).json({ user });
}

// Request permanent deletion for the authenticated Firebase identity
export async function requestAccountDeletion(
	_req: Request,
	res: Response,
): Promise<void> {
	// Never accept the target UID from the request body
	const firebaseUid = getAuthFirebaseUid(res);

	// Reject deletion requests when the background worker is disabled
	if (!env.ACCOUNT_DELETION_ENABLED) {
		throw createHttpError(
			503,
			"Account deletion is temporarily unavailable",
		);
	}

	// Persist the deletion request and remove local account data
	const deletion = await deleteAccount(firebaseUid);

	// Distinguish pending processing from completed deletion
	const statusCode = deletion.status === "pending" ? 202 : 200;

	// Prevent caching sensitive account deletion responses
	res.set("Cache-Control", "no-store");

	res.status(statusCode).json({ deletion });
}
