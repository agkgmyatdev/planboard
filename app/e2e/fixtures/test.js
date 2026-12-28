import { test as base, expect } from "@playwright/test";

// Restrict browser tests to the dedicated local application.
const allowedOrigin = "http://127.0.0.1:4173";

export const test = base.extend({
	networkIsolation: [
		async ({ context }, use) => {
			// Block requests to external services and the real API.
			await context.route("**/*", async (route) => {
				const url = new URL(route.request().url());

				if (url.origin !== allowedOrigin) {
					await route.abort("blockedbyclient");

					return;
				}

				await route.continue();
			});

			await use();
		},

		// Apply network isolation automatically to every test.
		{ auto: true },
	],
});

export { expect };
