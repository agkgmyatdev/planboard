import { createApiError } from "../../lib/api/api-error.js";

// Verify that a request or cache update belongs to the active identity.
export function isActiveScope(firebaseUser, uid) {
	return (
		typeof uid === "string" &&
		uid.length > 0 &&
		firebaseUser?.uid === uid &&
		firebaseUser.emailVerified === true
	);
}

// Reject a missing or outdated identity before sending a request.
export function requireScopedUser(firebaseUser, uid) {
	if (!isActiveScope(firebaseUser, uid)) {
		throw createApiError(401, "Authentication session changed");
	}

	return firebaseUser;
}
