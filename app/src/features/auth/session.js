import { apiRequest } from "@/lib/api/client";
import { createApiError } from "@/lib/api/api-error";
import { auth } from "@/lib/firebase";

import { sessionKey } from "./session-cache";
import { withVerifiedSession } from "./session-scope";

// Fetch the profile for the explicitly selected Firebase user.
export async function fetchSession(firebaseUser, signal) {
	// Bind the profile request to the active, verified identity.
	const data = await withVerifiedSession(
		firebaseUser,
		() => auth.currentUser,
		() =>
			apiRequest("/api/auth/me", {
				expectedUser: firebaseUser,
				signal,
			}),
	);

	// Require a valid application profile.
	if (!data?.user?.id) {
		throw createApiError(500, "Unable to load account profile.");
	}

	return data.user;
}

// Share query settings between login actions and the provider.
export function sessionOptions(firebaseUser) {
	return {
		queryKey: sessionKey(firebaseUser?.uid),
		queryFn: ({ signal }) => fetchSession(firebaseUser, signal),
		enabled: Boolean(firebaseUser?.emailVerified),
		staleTime: 30_000,
		retry: false,
		networkMode: "always",
	};
}
