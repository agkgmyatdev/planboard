import { performance } from "node:perf_hooks";

import { Prisma } from "../../generated/prisma/client.js";

import { prisma } from "./prisma.js";
import { env } from "../../config/env.js";

// Bound the wait for a database transaction.
const TRANSACTION_MAX_WAIT_MS = 5_000;

// Allow time for the lock and remote database operations.
const TRANSACTION_TIMEOUT_MS = 15_000;

// Serialize account provisioning and deletion for the same Firebase UID.
export async function withFirebaseUserLock<T>(
	firebaseUid: string,
	operation: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
	// Build an application-specific lock name.
	const lockName = `planboard:firebase:${firebaseUid}`;

	// Track the transaction lifecycle.
	const startedAt = performance.now();

	let transactionReadyAt: number | undefined;
	let lockAcquiredAt: number | undefined;
	let operationFinishedAt: number | undefined;

	let outcome: "success" | "error" = "error";

	try {
		const result = await prisma.$transaction(
			async (tx) => {
				// Record when the transaction is ready.
				transactionReadyAt = performance.now();

				// Acquire a transaction-scoped PostgreSQL advisory lock.
				await tx.$queryRaw`
                    SELECT 1 AS locked
                    FROM pg_advisory_xact_lock(
                        hashtextextended(
                            ${lockName}::text,
                            0::bigint
                        )
                    )
                `;

				// Record successful lock acquisition.
				lockAcquiredAt = performance.now();

				// Execute the operation after obtaining the lock.
				const value = await operation(tx);

				// Record completion of database operations.
				operationFinishedAt = performance.now();

				return value;
			},
			{
				isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,

				maxWait: TRANSACTION_MAX_WAIT_MS,

				timeout: TRANSACTION_TIMEOUT_MS,
			},
		);

		// Mark only successfully finalized transactions as successful.
		outcome = "success";

		return result;
	} finally {
		// Never log the lock name, UID, SQL arguments, or result.
		if (env.NODE_ENV === "development") {
			const finishedAt = performance.now();

			// Return null when a transaction stage did not complete.
			const duration = (from?: number, to?: number) =>
				from === undefined || to === undefined
					? null
					: Math.round(to - from);

			// Report development-only transaction timings.
			console.info("Database transaction timing", {
				startMs: duration(startedAt, transactionReadyAt),

				lockMs: duration(transactionReadyAt, lockAcquiredAt),

				operationMs: duration(lockAcquiredAt, operationFinishedAt),

				finalizeMs: duration(operationFinishedAt, finishedAt),

				totalMs: duration(startedAt, finishedAt),

				outcome,
			});
		}
	}
}
