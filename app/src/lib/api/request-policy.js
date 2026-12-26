import { createApiError } from "./api-error.js";

// Restrict authenticated requests to the configured API origin.
export function resolveApiRequestUrl(apiUrl, path) {
	if (
		typeof path !== "string" ||
		!path.startsWith("/api/") ||
		path.includes("#") ||
		/[\s\\]/.test(path)
	) {
		throw createApiError(400, "Invalid API request path");
	}

	const url = new URL(path, apiUrl);

	// Check the normalized destination, including dot segments.
	if (
		url.origin !== new URL(apiUrl).origin ||
		!url.pathname.startsWith("/api/")
	) {
		throw createApiError(400, "Invalid API request path");
	}

	return url.href;
}

// Retry unauthorized reads only; never replay writes.
export function canRetryUnauthorized(options = {}) {
	const method = (options.method ?? "GET").toUpperCase();

	return (
		options.retryUnauthorized !== false &&
		(method === "GET" || method === "HEAD")
	);
}

// Build a restricted authenticated request configuration.
export function createApiRequestConfig(apiUrl, path, options, token) {
	const url = resolveApiRequestUrl(apiUrl, path);

	options.signal?.throwIfAborted();

	if (typeof token !== "string" || !token.trim()) {
		throw createApiError(401, "Authentication required");
	}

	const headers = {
		Authorization: `Bearer ${token}`,
	};

	if (options.body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	return {
		url,

		init: {
			method: options.method ?? "GET",

			headers,

			body:
				options.body === undefined
					? undefined
					: JSON.stringify(options.body),

			credentials: "omit",

			cache: "no-store",

			redirect: "error",

			signal: options.signal,
		},
	};
}
