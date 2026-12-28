import { createApiError } from "../../lib/api/api-error.js";

// Verify that a request belongs to the active Firebase identity.
export function isActiveScope(firebaseUser, uid) {
	return (
		typeof uid === "string" &&
		uid.length > 0 &&
		firebaseUser?.uid === uid &&
		firebaseUser.emailVerified === true
	);
}

// Reject a missing or outdated identity.
export function requireScopedUser(firebaseUser, uid) {
	if (!isActiveScope(firebaseUser, uid)) {
		throw createApiError(401, "Authentication session changed");
	}

	return firebaseUser;
}

// Require the original, verified Firebase user.
function requireVerifiedSessionUser(expectedUser, currentUser) {
	if (
		!expectedUser ||
		expectedUser !== currentUser ||
		typeof expectedUser.uid !== "string" ||
		!expectedUser.uid
	) {
		throw createApiError(401, "Authentication session changed");
	}

	if (expectedUser.emailVerified !== true) {
		throw createApiError(403, "Please verify your email address.");
	}
}

// Reject results if authentication changes during profile loading.
export async function withVerifiedSession(
	expectedUser,
	getCurrentUser,
	loadProfile,
) {
	requireVerifiedSessionUser(expectedUser, getCurrentUser());

	const result = await loadProfile();

	requireVerifiedSessionUser(expectedUser, getCurrentUser());

	return result;
}

// Manage authentication generations in memory.
export function createMutationSession() {
	let generation = 0;

	let active = null;

	// Advance the generation whenever authentication changes.
	function advance(firebaseUser) {
		generation += 1;

		active = firebaseUser?.emailVerified
			? {
					uid: firebaseUser.uid,
					sessionId: generation,
					firebaseUser,
				}
			: null;

		return generation;
	}

	// Validate both the identity and authentication generation.
	function isActive(scope, firebaseUser) {
		return Boolean(
			scope &&
			active &&
			active.uid === scope.uid &&
			active.sessionId === scope.sessionId &&
			active.firebaseUser === firebaseUser &&
			firebaseUser?.emailVerified === true,
		);
	}

	// Reject operations belonging to an outdated session.
	function require(scope, firebaseUser) {
		if (!isActive(scope, firebaseUser)) {
			throw createApiError(401, "Authentication session changed");
		}

		return firebaseUser;
	}

	return {
		advance,
		isActive,
		require,
	};
}

// Share one session manager throughout the application.
export const mutationSession = createMutationSession();
