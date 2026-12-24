import { withFirebaseUserLock } from "../../lib/db/firebase-user-lock.js";
import { createHttpError } from "../../lib/errors/httpError.js";

// Expose only the deletion request's public state
export type AccountDeletionResult = {
	status: "pending" | "completed";
	requestedAt: Date;
	completedAt: Date | null;
};

// Select only the required deletion request fields
const deletionSelect = {
	requestedAt: true,
	completedAt: true,
} as const;

// Convert a persisted request into its public state
function toDeletionResult(record: {
	requestedAt: Date;
	completedAt: Date | null;
}): AccountDeletionResult {
	return {
		status: record.completedAt ? "completed" : "pending",

		requestedAt: record.requestedAt,
		completedAt: record.completedAt,
	};
}

// Request deletion using the verified Firebase identity
export async function deleteAccount(
	firebaseUid: string,
): Promise<AccountDeletionResult> {
	// Never allow an absent or empty identity to reach a deletion query
	if (typeof firebaseUid !== "string" || !firebaseUid.trim()) {
		throw createHttpError(500, "Authentication context is missing");
	}

	// Serialize account deletion and account provisioning
	return withFirebaseUserLock(firebaseUid, async (tx) => {
		// Reuse an existing request without resetting retry state
		const existingRequest = await tx.accountDeletion.findUnique({
			where: { firebaseUid },
			select: deletionSelect,
		});

		if (existingRequest) {
			return toDeletionResult(existingRequest);
		}

		// Resolve the exact local account owned by the verified UID
		const user = await tx.user.findUnique({
			where: { firebaseUid },
			select: { id: true },
		});

		if (user) {
			// Guard against inconsistent ownership before cascade deletion
			const foreignTask = await tx.task.findFirst({
				where: {
					userId: {
						not: user.id,
					},
					project: {
						is: {
							userId: user.id,
						},
					},
				},
				select: { id: true },
			});

			if (foreignTask) {
				throw createHttpError(409, "Account data integrity conflict");
			}
		}

		// Record the durable request before removing application data
		const request = await tx.accountDeletion.create({
			data: { firebaseUid },
			select: deletionSelect,
		});

		// Remove only the matching local account and its related data
		if (user) {
			await tx.user.delete({
				where: {
					id: user.id,
					firebaseUid,
				},
				select: { id: true },
			});
		}

		// Firebase deletion will be completed by the retry worker
		return toDeletionResult(request);
	});
}
