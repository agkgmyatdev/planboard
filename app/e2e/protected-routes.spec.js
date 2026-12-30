import { test, expect } from "./fixtures/test.js";

// Verify that the guest sees the login page, not the private layout.
async function expectGuestLogin(page) {
	await expect(page).toHaveURL("/login");

	await expect(
		page.getByRole("heading", {
			name: "Welcome back",
			level: 1,
		}),
	).toBeVisible();

	await expect(page.locator("#main-content")).toHaveCount(0);

	await expect(
		page.getByRole("navigation", {
			name: "Main navigation",
			includeHidden: true,
		}),
	).toHaveCount(0);
}

// Read the return destination stored by React Router.
async function expectReturnDestination(page, pathname, search = "") {
	const destination = await page.evaluate(
		() => window.history.state?.usr?.from,
	);

	expect(destination).toEqual({
		pathname,
		search,
	});
}

test.describe("Protected routes", () => {
	const routes = [
		{ name: "dashboard", pathname: "/" },
		{ name: "today", pathname: "/today" },
		{ name: "projects", pathname: "/projects" },
		{ name: "tasks", pathname: "/tasks" },
		{ name: "settings", pathname: "/settings" },
	];

	for (const { name, pathname } of routes) {
		test(`redirects unauthenticated visitors from ${name}`, async ({
			page,
		}) => {
			// Observe API attempts even when network isolation blocks them.
			const apiRequests = [];

			page.on("request", (request) => {
				const url = new URL(request.url());

				if (
					url.origin === "http://127.0.0.1:4100" ||
					url.pathname.startsWith("/api/")
				) {
					apiRequests.push(url.pathname);
				}
			});

			await page.goto(pathname);

			await expectGuestLogin(page);

			await expectReturnDestination(page, pathname);

			// Guests must not load private data during redirection.
			expect(apiRequests).toEqual([]);
		});
	}

	test("preserves an encoded return destination after reload", async ({
		page,
	}) => {
		const search = "?q=hello%20world&status=todo";

		await page.goto(`/tasks${search}`);

		await expectGuestLogin(page);

		await expectReturnDestination(page, "/tasks", search);

		// Reloading the login page must preserve the intended destination.
		await page.reload();

		await expectGuestLogin(page);

		await expectReturnDestination(page, "/tasks", search);
	});

	test("protects the dashboard recovery link on unknown routes", async ({
		page,
	}) => {
		await page.goto("/unknown-planboard-route");

		await page
			.getByRole("link", {
				name: "Back to dashboard",
			})
			.click();

		await expectGuestLogin(page);

		await expectReturnDestination(page, "/");
	});
});
