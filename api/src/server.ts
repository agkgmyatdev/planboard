import { createServer } from "node:http";

import { app } from "./app.js";
import { env } from "./config/env.js";

import { prisma } from "./lib/db/prisma.js";

import { stopDatabaseReadiness } from "./lib/db/readiness.js";

import { startAccountDeletionWorker } from "./workers/accountDeletionWorker.js";

// Bound the time available for graceful shutdown.
const SHUTDOWN_TIMEOUT_MS = 25_000;

// Create the HTTP server.
const server = createServer(app);

// Store the asynchronous worker cleanup function.
let stopAccountDeletionWorker: (() => Promise<void>) | undefined;

// Prevent duplicate shutdown operations.
let shuttingDown = false;

// Stop accepting requests and wait for active HTTP connections.
function closeHttpServer(): Promise<void> {
	return new Promise((resolve, reject) => {
		server.close((error) => {
			if (
				error &&
				!("code" in error && error.code === "ERR_SERVER_NOT_RUNNING")
			) {
				reject(error);

				return;
			}

			resolve();
		});
	});
}

// Drain requests and worker activity before disconnecting Prisma.
async function shutdown(reason: string): Promise<void> {
	// Handle repeated termination signals only once.
	if (shuttingDown) return;

	shuttingDown = true;

	console.log(`Shutdown started: ${reason}`);

	// Force termination if ongoing work cannot finish.
	const deadline = setTimeout(() => {
		console.error("Graceful shutdown timed out.");

		process.exit(1);
	}, SHUTDOWN_TIMEOUT_MS);

	try {
		// Drain HTTP requests, readiness queries, and worker activity concurrently.
		await Promise.all([
			closeHttpServer(),
			stopDatabaseReadiness(),
			stopAccountDeletionWorker?.(),
		]);

		// Release database resources after ongoing work finishes.
		await prisma.$disconnect();

		console.log("Graceful shutdown completed.");
	} catch {
		// Avoid exposing internal error details.
		console.error("Graceful shutdown failed.");

		process.exit(1);
	} finally {
		// Remove the shutdown deadline timer.
		clearTimeout(deadline);
	}
}

// Handle termination signals from the operating system.
process.on("SIGINT", () => void shutdown("SIGINT"));

process.on("SIGTERM", () => void shutdown("SIGTERM"));

// Handle server failures without exposing internal details.
server.on("error", () => {
	console.error("HTTP server failed.");

	process.exitCode = 1;

	void shutdown("HTTP server error");
});

// Start listening after shutdown handlers are installed.
server.listen(env.PORT, () => {
	if (shuttingDown) return;

	console.log(`PlanBoard API is running on http://localhost:${env.PORT}`);

	// Start deletion polling only when explicitly enabled.
	if (env.ACCOUNT_DELETION_ENABLED) {
		stopAccountDeletionWorker = startAccountDeletionWorker();

		console.log("Account deletion worker started.");
	}
});
