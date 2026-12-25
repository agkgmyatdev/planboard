import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import type { Request, Response, NextFunction } from "express";

import { env } from "./config/env.js";

import { authRouter } from "./routes/auth.js";
import { projectRouter } from "./routes/project.js";
import { taskRouter } from "./routes/task.js";

import { resolveHttpError } from "./lib/errors/httpError.js";

// Create the Express application.
export const app = express();

// Trust the configured proxy in production.
if (env.NODE_ENV === "production") {
	app.set("trust proxy", 1);
}

// Apply secure HTTP headers.
app.use(helmet());

// Prevent HTTP caches from storing private API responses.
app.use("/api", (_req, res, next) => {
	res.setHeader("Cache-Control", "no-store");

	next();
});

// Allow requests from the configured frontend origin.
app.use(
	cors({
		origin: env.CLIENT_URL,
	}),
);

// Limit each IP to 100 requests per 15 minutes.
const rateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,

	limit: 100,

	standardHeaders: "draft-8",

	legacyHeaders: false,

	ipv6Subnet: 56,

	// Return a consistent JSON rate-limit response.
	message: {
		message: "Too many requests. Try again later.",
	},
});

// Apply global rate limiting.
app.use(rateLimiter);

// Parse JSON requests with a limited body size.
app.use(
	express.json({
		limit: "10kb",
	}),
);

// Parse URL-encoded requests with a limited body size.
app.use(
	express.urlencoded({
		extended: false,
		limit: "10kb",
	}),
);

// Provide a basic API health endpoint.
app.get("/api/health", (_req, res) => {
	res.status(200).json({
		message: "PlanBoard API is running...",
	});
});

// Register application routes.
app.use("/api/auth", authRouter);

app.use("/api/projects", projectRouter);

app.use("/api/tasks", taskRouter);

// Handle unknown routes.
app.use((_req, res) => {
	res.status(404).json({
		message: "Route not found",
	});
});

// Handle application errors.
app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
	// Delegate errors when the response has already started.
	if (res.headersSent) {
		next(error);
		return;
	}

	// Convert errors into safe HTTP responses.
	const { status, message } = resolveHttpError(error);

	// Never log raw request data or exception details.
	if (status >= 500) {
		console.error("API request failed", { status });
	}

	// Return a consistent JSON error response.
	res.status(status).json({
		message,
	});
});
