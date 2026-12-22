import { Router } from "express";
import { me } from "../controllers/authController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

// Create the authentication router
export const authRouter = Router();

// Return the authenticated Firebase user's profile
authRouter.get("/me", requireAuth, me);
