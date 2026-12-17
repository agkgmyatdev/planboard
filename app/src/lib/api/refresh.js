import { env } from "@/lib/env";
import { clearAccessToken, setAccessToken } from "./token-store";

export async function requestNewAccessToken() {
	const response = await fetch(`${env.apiUrl}/api/auth/refresh`, {
		method: "POST",
		credentials: "include",
	});

	if (!response.ok) {
		clearAccessToken();
		return false;
	}

	const data = await response.json();
	setAccessToken(data.accessToken);
	return true;
}

let refreshInProgress = null;

// If several requests get a 401 together, they all wait for one refresh call
export function refreshAccessToken() {
	if (!refreshInProgress) {
		refreshInProgress = requestNewAccessToken().finally(() => {
			refreshInProgress = null;
		});
	}
	return refreshInProgress;
}
