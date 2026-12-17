import { env } from "@/lib/env";
import { getAccessToken } from "./token-store";

// options: { method, body, skipRefresh }
// skipRefresh stops login/register from trying a refresh on 401

export function sendRequest(path, options) {
	const headers = {};

	if (options.body !== undefined) {
		headers["Content-Type"] = "Application/json";
	}

	const token = getAccessToken();
	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}
	return fetch(`${env.apiUrl}${path}`, {
		method: options.method ?? "GET",
		headers,
		body: options.body === undefined ? undefined : JSON.stringify(options.body),
		// Send the refresh token cookie to the API
		credentials: "include",
	});
}
