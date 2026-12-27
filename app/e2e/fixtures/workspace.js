import { test as base, expect } from "./test.js";

import { handleProjectRequest } from "./project-api.js";
import { handleTaskRequest } from "./task-api.js";

const appOrigin = "http://127.0.0.1:4173";
const apiOrigin = "http://127.0.0.1:4100";
const firebaseOrigin = "https://identitytoolkit.googleapis.com";

// Use disposable authentication values.
const uid = "e2e-firebase-user";
const email = "tester@example.invalid";
const password = "test-only-password";
const token = "e2e-not-a-real-token";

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

export const test = base.extend({
	workspace: async ({ page }, provide) => {
		// Create isolated data for each test.
		const workspace = {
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

			tasks: [],

			// Track project API requests.
			projectRequests: [],

			// Track task API requests.
			taskRequests: [],

			// Sign in using the isolated test identity.
			async signIn(destination = "/projects") {
				await page.goto(destination);

				await expect(page).toHaveURL("/login");

				await page.getByLabel("Email", { exact: true }).fill(email);

				await page
					.getByLabel("Password", { exact: true })
					.fill(password);

				await page
					.getByRole("button", {
						name: "Log in",
						exact: true,
					})
					.click();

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

				if (request.method() === "OPTIONS") {
					return respond(route, 204);
				}

				if (request.method() !== "POST") {
					return route.abort("blockedbyclient");
				}

				const body = request.postDataJSON();

				// Simulate email and password authentication.
				if (pathname === "/v1/accounts:signInWithPassword") {
					if (body?.email !== email || body?.password !== password) {
						return respond(route, 400, {
							error: {
								message: "INVALID_LOGIN_CREDENTIALS",
							},
						});
					}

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

							providerUserInfo: [
								{
									providerId: "password",
									email,
								},
							],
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

				// Keep the profile endpoint read-only.
				if (request.method() === "GET" && pathname === "/api/auth/me") {
					return respond(route, 200, {
						user: profile,
					});
				}

				// Never forward unexpected requests to a real API.
				return route.abort("blockedbyclient");
			},
		);

		await provide(workspace);
	},
});

export { expect };
