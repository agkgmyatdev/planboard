import { env } from "@/lib/env";

// Send an HTTP request using the supplied Firebase ID token
export function sendRequest(path, options = {}, token) {
	// Prepare headers for the outgoing API request
	const headers = {};

	// Add JSON content type when a request body exists
	if (options.body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	return fetch(`${env.apiUrl}${path}`, {
		method: options.method ?? "GET",
		headers,
		body:
			options.body === undefined
				? undefined
				: JSON.stringify(options.body),
		// Firebase authentication does not require custom refresh cookies
		credentials: "omit",
		// Allow callers to cancel requests
		signal: options.signal,
	});
}
