import { auth } from "@/lib/firebase";

import {
	requireScopedUser,
	mutationSession,
} from "@/features/auth/session-scope";

// Bind a read request to the expected Firebase identity.
export function scopedRequestOptions(uid, signal) {
	return {
		expectedUser: requireScopedUser(auth.currentUser, uid),

		signal,
	};
}

// Bind a write request to its original authentication session.
export function scopedMutationOptions(scope) {
	// Recheck the authentication scope throughout the request.
	const assertSession = () =>
		mutationSession.require(scope, auth.currentUser);

	return {
		expectedUser: assertSession(),

		assertSession,

		retryUnauthorized: false,
	};
}
