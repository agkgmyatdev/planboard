import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "./prisma.js";

// Serialize account provisioning and deletion for the same Firebase UID
export function withFirebaseUserLock<T>(
	firebaseUid: string,
	operation: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
	// Build an application-specific lock name
	const lockName = `planboard:firebase:${firebaseUid}`;

	return prisma.$transaction(
		async (tx) => {
			// Acquire a transaction-scoped PostgreSQL advisory lock
			await tx.$queryRaw`
                SELECT 1 AS locked
                FROM pg_advisory_xact_lock(
                    hashtextextended(
                        ${lockName}::text,
                        0::bigint
                    )
                )
            `;

			// Execute the operation after obtaining the lock
			return operation(tx);
		},
		{
			isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
		},
	);
}
