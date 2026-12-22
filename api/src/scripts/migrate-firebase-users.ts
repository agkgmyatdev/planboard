import { env } from "../config/env.js";
import { prisma } from "../lib/db/prisma.js";

// Limit the initial migration to one Firebase import batch
const MAX_IMPORT_USERS = 1000;

// Require an explicit project ID before importing accounts
const shouldApply = process.argv.includes(`--apply=${env.FIREBASE_PROJECT_ID}`);

// Migrate existing PlanBoard users to Firebase Authentication
async function migrateUsers() {
	// Read the existing accounts without modifying them
	const users = await prisma.user.findMany({
		select: {
			id: true,
			email: true,
			name: true,
			password: true,
			firebaseUid: true,
		},
		orderBy: {
			id: "asc",
		},
		take: MAX_IMPORT_USERS + 1,
	});
	// Stop when the account count exceeds the supported batch size
	if (users.length > MAX_IMPORT_USERS) {
		throw new Error("Migration requires multiple batches");
	}
	// Stop when there are no accounts to migrate
	if (users.length === 0) {
		console.log("No users to migrate");
		return;
	}
	// Reject accounts that have already been linked to Firebase
	if (users.some((user) => user.firebaseUid !== null)) {
		throw new Error("Migration mappings already exist");
	}
	// Normalize email addresses before checking for duplicates
	const emails = users.map((user) => user.email.trim().toLowerCase());

	// Reject duplicate normalized email addresses
	if (new Set(emails).size !== users.length) {
		throw new Error("Duplicate email addresses detected");
	}
	// Ensure every account has a supported bcrypt hash format
	const bcryptPattern = /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/;
}
