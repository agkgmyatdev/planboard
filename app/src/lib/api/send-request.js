import { env } from "@/lib/env";

import { normalizeFetchError } from "./api-error";

// Send an HTTP request using the supplied Firebase ID token.
export async function sendRequest(path, options = {}, token) {
	const headers = {};

	// Add JSON content type when a request body exists.
	if (options.body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	// Serialize before catching transport errors.
	const body =
		options.body === undefined ? undefined : JSON.stringify(options.body);

	try {
		return await fetch(`${env.apiUrl}${path}`, {
			method: options.method ?? "GET",

			headers,

			body,

			// Firebase authentication does not require refresh cookies.
			credentials: "omit",

			// Preserve TanStack Query cancellation.
			signal: options.signal,
		});
	} catch (error) {
		// Convert transport failures without exposing browser details.
		throw normalizeFetchError(error, options.signal);
	}
}
