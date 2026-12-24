import type { DecodedIdToken } from "firebase-admin/auth";

import { Prisma } from "../../generated/prisma/client.js";
import { createHttpError } from "../../lib/errors/httpError.js";
import { withFirebaseUserLock } from "../../lib/db/firebase-user-lock.js";

import { publicUserSelect } from "./shared.js";

// Resolve a verified Firebase identity to a PlanBoard user
export async function syncFirebaseUser(decodedToken: DecodedIdToken) {
	// Normalize the verified email address
	const email = decodedToken.email?.trim().toLowerCase();

	if (!email) {
		throw createHttpError(403, "Email address is required");
	}

	// Prevent unverified accounts from accessing application data
	if (decodedToken.email_verified !== true) {
		throw createHttpError(403, "Please verify your email address");
	}

	const firebaseUid = decodedToken.uid;

	try {
		return await withFirebaseUserLock(firebaseUid, async (tx) => {
			// Block both pending and completed deletion requests
			const deletion = await tx.accountDeletion.findUnique({
				where: { firebaseUid },
				select: { firebaseUid: true },
			});

			if (deletion) {
				throw createHttpError(403, "Account deletion requested");
			}

			// Find the existing PlanBoard account
			const existingUser = await tx.user.findUnique({
				where: { firebaseUid },
				select: publicUserSelect,
			});

			// Reuse the existing account
			if (existingUser) {
				return existingUser;
			}

			// Resolve the initial display name
			const name =
				typeof decodedToken.name === "string"
					? decodedToken.name.trim().slice(0, 50) || "PlanBoard user"
					: email.split("@")[0] || "PlanBoard user";

			// Accept only an optional HTTPS avatar URL
			const avatarUrl =
				typeof decodedToken.picture === "string" &&
				decodedToken.picture.startsWith("https://")
					? decodedToken.picture
					: null;

			// Provision only when no deletion request exists
			return tx.user.create({
				data: {
					firebaseUid,
					email,
					name,
					avatarUrl,
				},
				select: publicUserSelect,
			});
		});
	} catch (error) {
		// Handle identity conflicts after transaction rollback
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			throw createHttpError(409, "Account identity conflict");
		}

		// Preserve unexpected database errors
		throw error;
	}
}
