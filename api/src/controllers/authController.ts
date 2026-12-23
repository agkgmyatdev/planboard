import type { Response, Request } from "express";

import { createHttpError } from "../lib/errors/httpError.js";
import { getAuthUserId } from "../middlewares/requireAuth.js";
import { updateUserProfile } from "../services/user/updateProfile.js";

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
