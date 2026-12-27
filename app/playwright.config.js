import { defineConfig, devices } from "@playwright/test";

// Use the same local frontend origin as the existing API configuration.
const baseURL = "http://localhost:5173";

export default defineConfig({
	// Keep browser tests separate from unit tests.
	testDir: "./e2e",

	testMatch: "**/*.spec.js",

	// Run one browser worker during initial development.
	fullyParallel: false,

	workers: 1,

	// Avoid hiding unstable tests through automatic retries.
	retries: 0,

	// Bound test execution time.
	timeout: 30_000,

	// Bound web-first assertion time.
	expect: {
		timeout: 10_000,
	},

	// Keep terminal output readable.
	reporter: "list",

	use: {
		baseURL,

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

	// Start the local frontend automatically before testing.
	webServer: {
		command: "npm run dev -- --host localhost --port 5173 --strictPort",

		url: baseURL,

		// Force browser tests to use the local API.
		env: {
			VITE_API_URL: "http://localhost:4000",
		},

		// Never reuse an uncontrolled frontend server.
		reuseExistingServer: false,

		timeout: 60_000,
	},
});
