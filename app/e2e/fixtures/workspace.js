import { test as base, expect } from "./test.js";

import { handleProjectRequest } from "./project-api.js";
import { handleTaskRequest } from "./task-api.js";
import { handleProfileRequest } from "./profile-api.js";

// Configure isolated test origins.
const appOrigin = "http://127.0.0.1:4173";
const apiOrigin = "http://127.0.0.1:4100";
const firebaseOrigin = "https://identitytoolkit.googleapis.com";

// Use disposable authentication values.
const uid = "e2e-firebase-user";
const email = "tester@example.invalid";
const password = "test-only-password";
const token = "e2e-not-a-real-token";

// Define the initial test user profile.
const profile = {
	id: "e2e-user",
	name: "PlanBoard Tester",
	email,
	avatarUrl: null,
};

// Fulfill requests without contacting external services.
async function respond(route, status, json) {
	const headers = {
		"access-control-allow-origin": appOrigin,

		"access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",

		"access-control-allow-headers":
			"authorization, content-type, x-client-version, x-firebase-gmpid, x-firebase-client",
	};

	await route.fulfill({
		status,

		headers,

		...(json === undefined ? {} : { json }),
	});
}

// Extend the isolated Playwright test fixture.
export const test = base.extend({
	workspace: async ({ page }, provide) => {
		// Create isolated data for each test.
		const workspace = {
			// Preserve the initial profile independently for each test.
			profile: { ...profile },

			// Configure authentication providers independently for each test.
			providerIds: ["password"],

			// Track profile API requests.
			profileRequests: [],

			// Track account deletion attempts.
			accountRequests: [],

			// Track supported Firebase requests without storing credentials.
			firebaseRequests: [],

			// Initialize disposable project data.
			projects: [
				{
					id: "00000000-0000-4000-8000-000000000001",

					name: "Website redesign",

					description: "A disposable test project.",

					color: "#6366f1",

					createdAt: "2026-01-01T00:00:00.000Z",

					updatedAt: "2026-01-01T00:00:00.000Z",
				},
			],

			// Initialize an empty task collection.
			tasks: [],

			// Track project API requests.
			projectRequests: [],

			// Track task API requests.
			taskRequests: [],

			// Sign in using the isolated test identity.
			async signIn(destination = "/projects") {
				// Open the requested private route.
				await page.goto(destination);

				// Require unauthenticated visitors to sign in.
				await expect(page).toHaveURL("/login");

				// Enter the disposable email address.
				await page
					.getByLabel("Email", {
						exact: true,
					})
					.fill(email);

				// Enter the disposable password.
				await page
					.getByLabel("Password", {
						exact: true,
					})
					.fill(password);

				// Submit the login form.
				await page
					.getByRole("button", {
						name: "Log in",
						exact: true,
					})
					.click();

				// Verify restoration of the requested private route.
				await expect(page).toHaveURL(destination);
			},
		};

		// Mock Firebase authentication requests.
		await page.route(
			(url) =>
				url.origin === firebaseOrigin &&
				url.searchParams.get("key") === "demo-planboard-api-key" &&
				[
					"/v1/accounts:signInWithPassword",
					"/v1/accounts:lookup",
				].includes(url.pathname),

			async (route) => {
				const request = route.request();

				const pathname = new URL(request.url()).pathname;

				// Handle CORS preflight requests.
				if (request.method() === "OPTIONS") {
					return respond(route, 204);
				}

				// Reject unsupported Firebase request methods.
				if (request.method() !== "POST") {
					return route.abort("blockedbyclient");
				}

				// Record only non-sensitive request metadata.
				workspace.firebaseRequests.push({
					method: request.method(),
					pathname,
				});

				const body = request.postDataJSON();

				// Simulate email and password authentication.
				if (pathname === "/v1/accounts:signInWithPassword") {
					// Reject unexpected test credentials.
					if (body?.email !== email || body?.password !== password) {
						return respond(route, 400, {
							error: {
								message: "INVALID_LOGIN_CREDENTIALS",
							},
						});
					}

					// Return disposable authentication credentials.
					return respond(route, 200, {
						localId: uid,

						email,

						idToken: token,

						refreshToken: "e2e-not-a-real-refresh-token",

						expiresIn: "3600",
					});
				}

				// Reject unexpected tokens.
				if (body?.idToken !== token) {
					return route.abort("blockedbyclient");
				}

				// Return the verified test identity.
				return respond(route, 200, {
					users: [
						{
							localId: uid,

							email,

							emailVerified: true,

							displayName: profile.name,

							// Return the configured authentication providers.
							providerUserInfo: workspace.providerIds.map(
								(providerId) => ({
									providerId,

									email,

									rawId:
										providerId === "password"
											? email
											: "e2e-google-user",
								}),
							),
						},
					],
				});
			},
		);

		// Mock requests to the disposable API origin.
		await page.route(
			(url) => url.origin === apiOrigin,

			async (route) => {
				const request = route.request();

				const pathname = new URL(request.url()).pathname;

				// Handle CORS preflight requests.
				if (request.method() === "OPTIONS") {
					return respond(route, 204);
				}

				// Require the expected test token.
				if (request.headers().authorization !== `Bearer ${token}`) {
					return respond(route, 401, {
						message: "Authentication required",
					});
				}

				// Handle project reads and writes in memory.
				if (
					pathname === "/api/projects" ||
					pathname.startsWith("/api/projects/")
				) {
					return handleProjectRequest(route, workspace, respond);
				}

				// Handle task reads and writes in memory.
				if (
					pathname === "/api/tasks" ||
					pathname.startsWith("/api/tasks/")
				) {
					return handleTaskRequest(route, workspace, respond);
				}

				// Handle profile reads and updates in memory.
				if (pathname === "/api/auth/me") {
					return handleProfileRequest(route, workspace, respond);
				}

				// Record account deletion attempts without performing deletion.
				if (pathname === "/api/auth/account") {
					workspace.accountRequests.push({
						method: request.method(),
						pathname,
					});
				}

				// Never forward unexpected requests to a real API.
				return route.abort("blockedbyclient");
			},
		);

		// Provide the isolated workspace to the active test.
		await provide(workspace);
	},
});

export { expect };
