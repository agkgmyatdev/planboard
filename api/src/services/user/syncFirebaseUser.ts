import type { DecodedIdToken } from "firebase-admin/auth";

import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/db/prisma.js";
import { createHttpError } from "../../lib/errors/httpError.js";
import { withFirebaseUserLock } from "../../lib/db/firebase-user-lock.js";

import { publicUserSelect } from "./shared.js";

// Describe the two possible account lookup rows.
type AccountStateRow =
	| (Prisma.UserGetPayload<{ select: typeof publicUserSelect }> & {
			deletionRequested: false;
	  })
	| {
			id: null;
			name: null;
			email: null;
			avatarUrl: null;
			deletionRequested: true;
	  };

// Resolve both account states from a single committed database snapshot.
async function findActiveAccount(
	db: Pick<Prisma.TransactionClient, "$queryRaw">,
	firebaseUid: string,
) {
	// Read the account and deletion marker in one parameterized query.
	const rows = await db.$queryRaw<AccountStateRow[]>`
        SELECT id, name, email, "avatarUrl",
            FALSE AS "deletionRequested"
        FROM "users"
        WHERE "firebaseUid" = ${firebaseUid}

        UNION ALL

        SELECT NULL::uuid, NULL::text, NULL::text, NULL::text, TRUE
        FROM "account_deletions"
        WHERE "firebaseUid" = ${firebaseUid}
    `;

	// Block both pending and completed deletion requests first.
	if (rows.some((row) => row.deletionRequested)) {
		throw createHttpError(403, "Account deletion requested");
	}

	// Reuse an existing account without exposing internal flags.
	const existingUser = rows.find((row) => row.deletionRequested === false);

	if (existingUser) {
		const { id, name, email, avatarUrl } = existingUser;

		return { id, name, email, avatarUrl };
	}

	return null;
}

// Resolve a verified Firebase identity to a PlanBoard user.
export async function syncFirebaseUser(
	decodedToken: DecodedIdToken,
	{
		allowReadFastPath = false,
	}: {
		allowReadFastPath?: boolean;
	} = {},
) {
	// Normalize the verified email address.
	const email = decodedToken.email?.trim().toLowerCase();

	if (!email) {
		throw createHttpError(403, "Email address is required");
	}

	// Prevent unverified accounts from accessing application data.
	if (decodedToken.email_verified !== true) {
		throw createHttpError(403, "Please verify your email address");
	}

	const firebaseUid = decodedToken.uid;

	try {
		// Existing accounts on read routes need no interactive transaction.
		if (allowReadFastPath) {
			const existingUser = await findActiveAccount(prisma, firebaseUid);

			if (existingUser) {
				return existingUser;
			}
		}

		// Provisioning and the default mutation path retain the lock.
		return await withFirebaseUserLock(firebaseUid, async (tx) => {
			// Recheck the account after acquiring the provisioning lock.
			const existingUser = await findActiveAccount(tx, firebaseUid);

			if (existingUser) {
				return existingUser;
			}

			// Resolve the initial display name.
			const name =
				typeof decodedToken.name === "string"
					? decodedToken.name.trim().slice(0, 50) || "PlanBoard user"
					: email.split("@")[0] || "PlanBoard user";

			// Accept only an optional HTTPS avatar URL.
			const avatarUrl =
				typeof decodedToken.picture === "string" &&
				decodedToken.picture.startsWith("https://")
					? decodedToken.picture
					: null;

			// Provision only when no deletion request exists.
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
		// Handle identity conflicts after transaction rollback.
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			throw createHttpError(409, "Account identity conflict");
		}

		// Preserve unexpected database errors.
		throw error;
	}
}
