import { auth } from "@/lib/firebase";
import { createApiError } from "./api-error";
import { readBody, toApiError } from "./response";
import { sendRequest } from "./send-request";

// Ensure a request still belongs to the original Firebase session.
function assertCurrentUser(user) {
	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed");
	}
}

// Execute an authenticated API request.
export async function apiRequest(path, options = {}) {
	// Wait for Firebase to restore the initial authentication state.
	await auth.authStateReady();

	// Capture the explicitly expected user, if provided.
	const user = options.expectedUser ?? auth.currentUser;

	// Reject requests without an active Firebase session.
	if (!user) {
		throw createApiError(401, "Authentication required");
	}

	// Reject a session that changed before token retrieval.
	assertCurrentUser(user);

	// Retrieve a valid ID token from Firebase.
	const token = await user.getIdToken();

	// Prevent requests after the authentication session changes.
	assertCurrentUser(user);

	// Send the request with the current Firebase ID token.
	let response = await sendRequest(path, options, token);

	// Retry authentication failures only once.
	if (response.status === 401) {
		assertCurrentUser(user);

		// Force Firebase to refresh the ID token.
		const refreshedToken = await user.getIdToken(true);

		// Ensure the original Firebase session is still active.
		assertCurrentUser(user);

		// Retry the request with the refreshed ID token.
		response = await sendRequest(path, options, refreshedToken);
	}

	// Reject responses from an outdated authentication session.
	assertCurrentUser(user);

	// Convert unsuccessful responses into API errors.
	if (!response.ok) {
		throw await toApiError(response);
	}

	// Parse the successful API response.
	const data = await readBody(response);

	// Ensure the response belongs to the active session.
	assertCurrentUser(user);

	return data;
}
