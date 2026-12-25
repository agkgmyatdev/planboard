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
		// Never remove authentication while local account data still exists.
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

		// Perform the Firebase network request outside a database transaction.
		try {
			await firebaseAdminAuth.deleteUser(job.firebaseUid);
		} catch (error) {
			// An already deleted Firebase user is treated as success.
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
export async function processAccountDeletionBatch(): Promise<void> {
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
		try {
			await processJob(job);
		} catch {
			// A failed database write can be recovered after lease expiry.
			console.error(
				"Account deletion worker could not process a request.",
			);
		}
	}
}

// Start one polling loop and return a function that stops future polls.
export function startAccountDeletionWorker(): () => void {
	let running = false;

	const tick = async (): Promise<void> => {
		// Prevent overlapping batches within this worker.
		if (running) return;

		running = true;

		try {
			await processAccountDeletionBatch();
		} catch {
			console.error("Account deletion worker polling failed.");
		} finally {
			running = false;
		}
	};

	// Process pending requests immediately.
	void tick();

	// Continue processing requests at the configured interval.
	const timer = setInterval(() => void tick(), DELETION_POLL_MS);

	// Allow the Node.js process to exit naturally.
	timer.unref();

	// Stop future polling when shutting down the server.
	return () => clearInterval(timer);
}
