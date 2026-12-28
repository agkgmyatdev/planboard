const apiOrigin = "http://127.0.0.1:4100";
const appOrigin = "http://127.0.0.1:4173";

// Use a disposable marker to detect leaked server messages.
export const INTERNAL_MESSAGE = "internal-test-secret-marker";

// Override only matching requests to the disposable API.
export async function installApiFault(
	page,
	{
		pathname,
		method = "GET",
		status = 503,
		body = { message: INTERNAL_MESSAGE },
		wait,
	} = {},
) {
	const attempts = [];

	let enabled = true;

	await page.route(
		(url) => url.origin === apiOrigin && url.pathname === pathname,

		async (route) => {
			const request = route.request();

			// Preserve preflight and unrelated requests.
			if (!enabled || request.method() !== method) {
				return route.fallback();
			}

			// Record the failed request attempt.
			attempts.push({
				method,
				pathname,
			});

			// Hold the response when testing pending controls.
			if (wait) await wait;

			// Simulate a transport-level network failure.
			if (status === 0) {
				return route.abort("failed");
			}

			// Simulate an unsuccessful HTTP response.
			return route.fulfill({
				status,

				headers: {
					"access-control-allow-origin": appOrigin,
				},

				json: body,
			});
		},
	);

	return {
		attempts,

		// Restore the normal isolated API behavior.
		recover() {
			enabled = false;
		},
	};
}
