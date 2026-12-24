import { Router } from "express";

import {
	me,
	updateMe,
	requestAccountDeletion,
} from "../controllers/authController.js";

import { requireAuth, requireRecentAuth } from "../middlewares/requireAuth.js";

import { validateBody } from "../middlewares/validate.js";

import { updateProfileSchema } from "../config/user.js";

// Create the authentication router
export const authRouter = Router();

// Return the authenticated user's public profile
authRouter.get("/me", requireAuth, me);

// Update the authenticated user's profile
authRouter.patch(
	"/me",
	requireAuth,
	validateBody(updateProfileSchema),
	updateMe,
);

// Request deletion only after recent Firebase authentication
authRouter.delete("/account", requireRecentAuth, requestAccountDeletion);
