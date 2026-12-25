import { apiRequest } from "@/lib/api/client";
import { createApiError } from "@/lib/api/api-error";

import { sessionKey } from "./session-cache";

// Fetch the profile for the explicitly selected Firebase user.
export async function fetchSession(firebaseUser, signal) {
	// Reject accounts without a verified email address.
	if (!firebaseUser?.emailVerified) {
		throw createApiError(403, "Please verify your email address.");
	}

	// Bind the profile request to the selected Firebase identity.
	const data = await apiRequest("/api/auth/me", {
		expectedUser: firebaseUser,
		signal,
	});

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
