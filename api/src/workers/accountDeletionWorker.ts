import { prisma } from "../lib/db/prisma.js";
import { firebaseAdminAuth } from "../lib/firebase-admin.js";

import {
	DELETION_BATCH_SIZE,
	DELETION_LEASE_MS,
	DELETION_POLL_MS,
	getDeletionRetryDelayMs,
	isFirebaseUserNotFound,
} from "../lib/auth/account-deletion-policy.js";

type DeletionJob = {
	firebaseUid: string;
	attemptCount: number;
};

// Claim a request before calling an external service.
async function processJob(job: DeletionJob): Promise<void> {
	const now = new Date();

	const attempt = job.attemptCount + 1;

	const claim = await prisma.accountDeletion.updateMany({
		where: {
			firebaseUid: job.firebaseUid,
			completedAt: null,
			attemptCount: job.attemptCount,
			nextAttemptAt: { lte: now },
		},
		data: {
			attemptCount: { increment: 1 },
			nextAttemptAt: new Date(now.getTime() + DELETION_LEASE_MS),
		},
	});

	// Another worker may have claimed this request.
	if (claim.count !== 1) return;

	// Fence subsequent writes with the claimed attempt number.
	const where = {
		firebaseUid: job.firebaseUid,
		completedAt: null,
		attemptCount: attempt,
	};

	try {
		// Never remove authentication while local data still exists.
		const user = await prisma.user.findUnique({
			where: {
				firebaseUid: job.firebaseUid,
			},
			select: {
				id: true,
			},
		});

		if (user) {
			throw new Error("Local account still exists");
		}

		// Perform the Firebase request outside a database transaction.
		try {
			await firebaseAdminAuth.deleteUser(job.firebaseUid);
		} catch (error) {
			// An already deleted Firebase user counts as success.
			if (!isFirebaseUserNotFound(error)) {
				throw error;
			}
		}

		// Mark the request complete only after Firebase deletion succeeds.
		await prisma.accountDeletion.updateMany({
			where,
			data: {
				completedAt: new Date(),
			},
		});
	} catch {
		// Preserve pending requests and schedule another attempt.
		const retry = await prisma.accountDeletion.updateMany({
			where,
			data: {
				nextAttemptAt: new Date(
					Date.now() + getDeletionRetryDelayMs(attempt),
				),
			},
		});

		if (retry.count === 1) {
			console.error("Account deletion failed; retry scheduled.");
		}
	}
}

// Process a bounded batch of due deletion requests.
export async function processAccountDeletionBatch(
	shouldStop: () => boolean = () => false,
): Promise<void> {
	const jobs = await prisma.accountDeletion.findMany({
		where: {
			completedAt: null,
			nextAttemptAt: {
				lte: new Date(),
			},
		},

		orderBy: [{ nextAttemptAt: "asc" }, { firebaseUid: "asc" }],

		take: DELETION_BATCH_SIZE,

		select: {
			firebaseUid: true,
			attemptCount: true,
		},
	});

	for (const job of jobs) {
		// Leave unclaimed jobs available for a future worker.
		if (shouldStop()) break;

		try {
			await processJob(job);
		} catch {
			// A failed database write can recover after lease expiry.
			console.error(
				"Account deletion worker could not process a request.",
			);
		}
	}
}

// Start one polling loop and return an asynchronous stop function.
export function startAccountDeletionWorker(): () => Promise<void> {
	let stopped = false;

	let activeBatch: Promise<void> | undefined;

	const tick = (): void => {
		// Prevent overlapping batches and polls after shutdown.
		if (stopped || activeBatch) return;

		activeBatch = processAccountDeletionBatch(() => stopped)
			.catch(() => {
				console.error("Account deletion worker polling failed.");
			})
			.finally(() => {
				activeBatch = undefined;
			});
	};

	// Process pending requests immediately.
	tick();

	// Continue polling at the configured interval.
	const timer = setInterval(tick, DELETION_POLL_MS);

	// Allow the Node.js process to exit naturally.
	timer.unref();

	// Stop new work and wait for the active batch.
	return async () => {
		stopped = true;

		clearInterval(timer);

		await activeBatch;
	};
}
