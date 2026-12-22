import type { DecodedIdToken } from "firebase-admin/auth";
import { Prisma } from "../../generated/prisma/client.js";
import { createHttpError } from "../../lib/errors/httpError.js";
import { prisma } from "../../lib/db/prisma.js";

// Select only fields that are safe to expose to the client
const publicUserSelect = {
	id: true,
	name: true,
	email: true,
	avatarUrl: true,
} as const;

// Resolve a verified Firebase identity to a PlanBoard user
export async function syncFirebaseUser(decodedToken: DecodedIdToken) {
	// Require an email address from the verified Firebase token
	const email = decodedToken.email?.trim().toLowerCase();

	if (!email) {
		throw createHttpError(403, "Email address is required");
	}

	// Prevent unverified accounts from accessing application data
	if (decodedToken.email_verified !== true) {
		throw createHttpError(403, "Please verify your email address");
	}

	// Find the existing user by their Firebase identity
	const existingUser = await prisma.user.findUnique({
		where: {
			firebaseUid: decodedToken.uid,
		},
		select: publicUserSelect,
	});

	// Reuse the existing account instead of creating duplicates
	if (existingUser) {
		return existingUser;
	}

	// Resolve the initial display name
	const name =
		typeof decodedToken.name === "string"
			? decodedToken.name.trim().slice(0, 50) || "PlanBoard user"
			: email.split("@")[0] || "PlanBoard user";

	// Accept an optional HTTPS profile image
	const avatarUrl =
		typeof decodedToken.picture === "string" &&
		decodedToken.picture.startsWith("https://")
			? decodedToken.picture
			: null;

	try {
		// Provision a new PlanBoard account
		return await prisma.user.create({
			data: {
				firebaseUid: decodedToken.uid,
				email,
				name,
				avatarUrl,
			},
			select: publicUserSelect,
		});
	} catch (error) {
		// Handle unique constraint conflicts
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			// Reuse an account created by a concurrent request
			const concurrentUser = await prisma.user.findUnique({
				where: {
					firebaseUid: decodedToken.uid,
				},
				select: publicUserSelect,
			});

			if (concurrentUser) {
				return concurrentUser;
			}

			// Never link a conflicting account using email alone
			throw createHttpError(409, "Account identity conflict");
		}

		// Preserve unexpected database errors
		throw error;
	}
}
