import { apiRequest } from "@/lib/api/client";
import { createApiError } from "@/lib/api/api-error";
import { readBody, toApiError } from "@/lib/api/response";
import { sendRequest } from "@/lib/api/send-request";
import { auth } from "@/lib/firebase";

// Update the authenticated user's profile
export async function updateProfile(values) {
	// Send only the supported profile fields
	const data = await apiRequest("/api/auth/me", {
		method: "PATCH",
		body: {
			name: values.name,
		},
	});

	// Return the updated public user profile
	return data.user;
}

// Request deletion for the explicitly confirmed Firebase user
export async function requestAccountDeletion(firebaseUser) {
	// Never switch the deletion target to another authentication session
	if (!firebaseUser || auth.currentUser !== firebaseUser) {
		throw createApiError(401, "Authentication session changed.");
	}

	// Refresh the token after recent reauthentication
	const token = await firebaseUser.getIdToken(true);

	// Ensure the original user remains active before sending the request
	if (auth.currentUser !== firebaseUser) {
		throw createApiError(401, "Authentication session changed.");
	}

	// Send one destructive request without automatic authentication retries
	const response = await sendRequest(
		"/api/auth/account",
		{ method: "DELETE" },
		token,
	);

	// Forward server errors without retrying the deletion
	if (!response.ok) {
		throw await toApiError(response);
	}

	// Validate the acknowledgement before ending the local session
	const data = await readBody(response);
	const deletion = data?.deletion;

	if (
		!(response.status === 202 && deletion?.status === "pending") &&
		!(response.status === 200 && deletion?.status === "completed")
	) {
		throw new Error("Unexpected account deletion response.");
	}

	return deletion;
}
