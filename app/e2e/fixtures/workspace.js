import { test as base, expect } from "./test.js";

const appOrigin = "http://127.0.0.1:4173";
const apiOrigin = "http://127.0.0.1:4100";
const firebaseOrigin = "https://identitytoolkit.googleapis.com";

// These are disposable test values, not real Firebase credentials.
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

// Fulfill cross-origin requests without contacting any server.
async function respond(route, status, json) {
	const headers = {
		"access-control-allow-origin": appOrigin,

		"access-control-allow-methods": "GET, POST, OPTIONS",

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
		// Every test starts with its own isolated data.
		const workspace = {
			projects: [
				{
					id: "project-e2e-1",
					name: "Website redesign",
					description: "A disposable test project.",
					color: "#6366f1",
					createdAt: "2026-01-01T00:00:00.000Z",
					updatedAt: "2026-01-01T00:00:00.000Z",
				},
			],

			tasks: [],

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

		// Mock only the two Firebase requests used by password login.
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

				if (body?.idToken !== token) {
					return route.abort("blockedbyclient");
				}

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

		// Fulfill requests to the disposable API origin locally.
		await page.route(
			(url) => url.origin === apiOrigin,

			async (route) => {
				const request = route.request();

				const pathname = new URL(request.url()).pathname;

				if (request.method() === "OPTIONS") {
					return respond(route, 204);
				}

				if (request.headers().authorization !== `Bearer ${token}`) {
					return respond(route, 401, {
						message: "Authentication required",
					});
				}

				// Only read endpoints are supported at this stage.
				if (request.method() === "GET") {
					switch (pathname) {
						case "/api/auth/me":
							return respond(route, 200, {
								user: profile,
							});

						case "/api/projects":
							return respond(route, 200, {
								projects: workspace.projects,
							});

						case "/api/tasks":
							return respond(route, 200, {
								tasks: workspace.tasks,
							});
					}
				}

				// Never forward unexpected requests to a live backend.
				return route.abort("blockedbyclient");
			},
		);

		await provide(workspace);
	},
});

export { expect };
