import { refreshAccessToken } from "./refresh";
import { readBody, toApiError } from "./response";
import { sendRequest } from "./send-request";

export async function apiRequest(path, options = {}) {
	let response = await sendRequest(path, options);

	// Access token expired: get a new one and try the same request once more
	if (response.status === 401 && !options.skipRefresh) {
		const refreshed = await refreshAccessToken();

		if (refreshed) {
			response = await sendRequest(path, options);
		}
	}

	if (!response.ok) {
		throw await toApiError(response);
	}

	return readBody(response);
}
