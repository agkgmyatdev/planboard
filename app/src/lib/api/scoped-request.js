import { auth } from "@/lib/firebase";

import { requireScopedUser } from "@/features/auth/session-scope";

// Bind an API request to the identity specified by its query or mutation.
export function scopedRequestOptions(uid, signal) {
	return {
		expectedUser: requireScopedUser(auth.currentUser, uid),

		signal,
	};
}
