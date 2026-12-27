import { test, expect } from "./fixtures/workspace.js";

// Verify login and restoration of the original private route.
test("signs in and restores the requested private route", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects?q=hello%20world");

	await expect(
		page.getByRole("heading", {
			name: "Projects",
			level: 1,
		}),
	).toBeVisible();

	await expect(
		page.getByText("Website redesign", {
			exact: true,
		}),
	).toBeVisible();
});

// Verify an authenticated workspace with no projects.
test("renders an empty project list for a verified test user", async ({
	page,
	workspace,
}) => {
	workspace.projects = [];

	await workspace.signIn();

	await expect(
		page.getByRole("heading", {
			name: "No projects yet",
		}),
	).toBeVisible();
});

// Verify logout and restoration of private route protection.
test("signs out and removes access to the private workspace", async ({
	page,
	workspace,
}) => {
	await workspace.signIn();

	await expect(
		page.getByText("Website redesign", {
			exact: true,
		}),
	).toBeVisible();

	// Locate the menu using the authenticated user's name.
	await page
		.getByRole("button", {
			name: `${workspace.profile.name}, open account menu`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: "Log out",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/login");

	await expect(page.locator("#main-content")).toHaveCount(0);

	await page.goto("/projects");

	await expect(page).toHaveURL("/login");
});
