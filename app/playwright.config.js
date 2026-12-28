import { defineConfig, devices } from "@playwright/test";

// Use a dedicated local origin for browser tests.
const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
	// Keep browser tests separate from unit tests.
	testDir: "./e2e",

	testMatch: "**/*.spec.js",

	// Run browser tests sequentially during development.
	fullyParallel: false,

	workers: 1,

	retries: 0,

	// Bound test execution time.
	timeout: 30_000,

	expect: {
		timeout: 10_000,
	},

	reporter: "list",

	use: {
		baseURL,

		// Prevent service workers from bypassing request interception.
		serviceWorkers: "block",

		// Avoid recording sensitive authentication data.
		trace: "off",

		screenshot: "off",

		video: "off",
	},

	projects: [
		{
			name: "chromium",

			use: {
				...devices["Desktop Chrome"],
			},
		},
	],

	// Start a dedicated local frontend before testing.
	webServer: {
		command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",

		url: baseURL,

		// Replace live environment values with disposable placeholders.
		env: {
			VITE_API_URL: "http://127.0.0.1:4100",

			VITE_FIREBASE_API_KEY: "demo-planboard-api-key",

			VITE_FIREBASE_AUTH_DOMAIN: "demo-planboard.invalid",

			VITE_FIREBASE_PROJECT_ID: "demo-planboard",

			VITE_FIREBASE_APP_ID: "demo-planboard-app",
		},

		// Never reuse an uncontrolled frontend server.
		reuseExistingServer: false,

		timeout: 60_000,
	},
});
