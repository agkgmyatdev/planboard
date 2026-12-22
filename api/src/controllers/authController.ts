import type { Response, Request } from "express";

import { createHttpError } from "../lib/errors/httpError.js";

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
