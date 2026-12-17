import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validateBody } from "../middlewares/validate.js";
import {
    register,
    login,
    refresh,
    me,
    logout,
} from "../controllers/authController.js";
import { registerSchema, loginSchema } from "../config/auth.js";
import { requireAuth } from "../middlewares/requireAuth.js";

// Stricter than the global limit, to slow down password guessing
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 20, // Limit each IP to 20 requests per `window` (here, per 15 minutes).
    standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
    message: { message: "Too many attempts, try again later" },
});

export const authRouter = Router();

authRouter.post(
    "/register",
    authLimiter,
    validateBody(registerSchema),
    register,
);
authRouter.post("/login", authLimiter, validateBody(loginSchema), login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);
