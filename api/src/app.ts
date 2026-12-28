import express from "express";
import cors from "cors";
import helmet from "helmet";

import type { Request, Response, NextFunction } from "express";

import { env } from "./config/env.js";

import { getDatabaseErrorCode } from "./lib/db/errors.js";
import { checkDatabaseReadiness } from "./lib/db/readiness.js";

import { authRouter } from "./routes/auth.js";
import { projectRouter } from "./routes/project.js";
import { taskRouter } from "./routes/task.js";

import { ipRateLimiter } from "./middlewares/rate-limit.js";

import { resolveHttpError } from "./lib/errors/httpError.js";

// Create the Express application.
export const app = express();

// Trust only the deployment-configured number of proxy hops.
app.set("trust proxy", env.TRUST_PROXY_HOPS || false);

// Apply secure HTTP headers.
app.use(helmet());

// Prevent HTTP caches from storing private API responses.
app.use("/api", (_req, res, next) => {
	res.setHeader("Cache-Control", "no-store");

	next();
});

// Allow only the configured frontend origin.
app.use(
	cors({
		origin: [env.CLIENT_URL],
	}),
);

// Keep lightweight health checks outside normal API limits.
app.get("/api/health", (_req, res) => {
	res.status(200).json({
		message: "PlanBoard API is running...",
	});
});

// Check database readiness without exposing internal failure details.
app.get("/api/ready", async (_req, res) => {
	const ready = await checkDatabaseReadiness();

	res.status(ready ? 200 : 503).json({
		status: ready ? "ready" : "not_ready",
	});
});

// Apply the IP limit before authentication and body parsing.
app.use(ipRateLimiter);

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
	// Delegate a sanitized error when the response has already started.
	if (res.headersSent) {
		next(new Error("Response interrupted"));
		return;
	}

	// Convert errors into safe HTTP responses.
	const { status, message } = resolveHttpError(error);

	// Never log raw request data or exception details.
	if (status >= 500) {
		// Resolve recognized Prisma database error codes.
		const databaseCode = getDatabaseErrorCode(error);

		// Expose only validated database codes during development.
		console.error("API request failed", {
			status,

			...(env.NODE_ENV === "development" &&
			databaseCode &&
			/^P[0-9]{4}$/.test(databaseCode)
				? { databaseCode }
				: {}),
		});
	}

	// Return a consistent JSON error response.
	res.status(status).json({
		message,
	});
});
