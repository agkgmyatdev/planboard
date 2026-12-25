import { Router } from "express";

import {
	me,
	updateMe,
	requestAccountDeletion,
} from "../controllers/authController.js";

import { requireAuth, requireRecentAuth } from "../middlewares/requireAuth.js";

import {
	userRateLimiter,
	accountDeletionRateLimiter,
} from "../middlewares/rate-limit.js";

import { validateBody } from "../middlewares/validate.js";

import { updateProfileSchema } from "../config/user.js";

// Create the authentication router.
export const authRouter = Router();

// Return the authenticated user's public profile.
authRouter.get("/me", requireAuth, userRateLimiter, me);

// Update the authenticated user's profile.
authRouter.patch(
	"/me",
	requireAuth,
	userRateLimiter,
	validateBody(updateProfileSchema),
	updateMe,
);

// Protect permanent account deletion with additional limits.
authRouter.delete(
	"/account",
	requireRecentAuth,
	userRateLimiter,
	accountDeletionRateLimiter,
	requestAccountDeletion,
);
