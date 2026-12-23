import { Router } from "express";

import { me, updateMe } from "../controllers/authController.js";

import { requireAuth } from "../middlewares/requireAuth.js";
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
