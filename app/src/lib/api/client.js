import { auth } from "@/lib/firebase";

import { createApiError } from "./api-error";
import { readBody, toApiError } from "./response";
import { sendRequest } from "./send-request";
import { canRetryUnauthorized } from "./request-policy";

// Verify the expected identity and optional session scope.
function assertCurrentUser(user, options) {
	options.signal?.throwIfAborted();

	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed");
	}

	options.assertSession?.();
}

// Execute an authenticated API request.
export async function apiRequest(path, options = {}) {
	// Reject cancelled requests before waiting for Firebase.
	options.signal?.throwIfAborted();

	// Wait for Firebase authentication initialization.
	await auth.authStateReady();

	// Resolve the expected Firebase identity.
	const user = options.expectedUser ?? auth.currentUser;

	if (!user) {
		throw createApiError(401, "Authentication required");
	}

	// Validate before retrieving a token.
	assertCurrentUser(user, options);

	const token = await user.getIdToken();

	// Validate again before sending the request.
	assertCurrentUser(user, options);

	let response = await sendRequest(path, options, token);

	// Reject responses from outdated sessions.
	assertCurrentUser(user, options);

	// Retry unauthorized reads at most once.
	if (response.status === 401 && canRetryUnauthorized(options)) {
		const refreshedToken = await user.getIdToken(true);

		// Ensure the session remains valid before retrying.
		assertCurrentUser(user, options);

		response = await sendRequest(path, options, refreshedToken);
	}

	// Validate the response before processing it.
	assertCurrentUser(user, options);

	if (!response.ok) {
		const error = await toApiError(response);

		// Prevent obsolete API errors from reaching the active session.
		assertCurrentUser(user, options);

		throw error;
	}

	// Parse the successful response.
	const data = await readBody(response);

	// Validate again after asynchronous response parsing.
	assertCurrentUser(user, options);

	return data;
}
