import { env } from "@/lib/env";

import { normalizeFetchError } from "./api-error";
import { createApiRequestConfig } from "./request-policy";

// Send an HTTP request using the supplied Firebase ID token.
export async function sendRequest(path, options = {}, token) {
	// Validate the destination and serialize outside the transport handler.
	const { url, init } = createApiRequestConfig(
		env.apiUrl,
		path,
		options,
		token,
	);

	try {
		return await fetch(url, init);
	} catch (error) {
		// Convert transport failures without exposing browser details.
		throw normalizeFetchError(error, options.signal);
	}
}
