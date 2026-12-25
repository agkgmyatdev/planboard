import { createApiError } from "../../lib/api/api-error.js";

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

	// Check both identity and authentication generation.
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

	return { advance, isActive, require };
}

// Share one session manager throughout the application.
export const mutationSession = createMutationSession();
