import { apiRequest } from "@/lib/api/client";

import { readBody, toApiError } from "@/lib/api/response";
import { sendRequest } from "@/lib/api/send-request";

import { scopedMutationOptions } from "@/lib/api/scoped-request";

// Update the profile within the original authentication session.
export async function updateProfile(values, scope) {
	const data = await apiRequest("/api/auth/me", {
		...scopedMutationOptions(scope),

		method: "PATCH",

		body: {
			name: values.name,
		},
	});

	return data.user;
}

// Request deletion for the explicitly confirmed session.
export async function requestAccountDeletion(scope) {
	const { expectedUser: firebaseUser, assertSession } =
		scopedMutationOptions(scope);

	// Refresh the token after recent reauthentication.
	const token = await firebaseUser.getIdToken(true);

	// Recheck the original session before requesting deletion.
	assertSession();

	// Send one destructive request without automatic retries.
	const response = await sendRequest(
		"/api/auth/account",
		{ method: "DELETE" },
		token,
	);

	// Forward server errors without retrying deletion.
	if (!response.ok) {
		throw await toApiError(response);
	}

	// Validate the deletion acknowledgement.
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
