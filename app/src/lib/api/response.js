import { createApiError } from "./api-error";

export async function toApiError(response) {
	// The body may be empty or not JSON, so fall back to an empty object
	const body = await response.json().catch(() => ({}));

	return createApiError(
		response.status,
		body.message ?? "Something went wrong",
		body.errors ?? {},
	);
}

export async function readBody(response) {
	// 204 No Content has nothing to parse
	if (response.status === 204) return undefined;

	return response.json();
}
