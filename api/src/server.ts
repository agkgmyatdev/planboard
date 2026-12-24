import { app } from "./app.js";
import { env } from "./config/env.js";

import { startAccountDeletionWorker } from "./workers/accountDeletionWorker.js";

// Store the worker cleanup function
let stopAccountDeletionWorker: (() => void) | undefined;

const server = app.listen(env.PORT, () => {
	console.log(`PlanBoard API is running on http://localhost:${env.PORT}`);

	// Only start the deletion worker when explicitly enabled
	if (env.ACCOUNT_DELETION_ENABLED) {
		stopAccountDeletionWorker = startAccountDeletionWorker();

		console.log("Account deletion worker started.");
	}
});

// Stop future polling when the HTTP server closes
server.once("close", () => {
	stopAccountDeletionWorker?.();
});
