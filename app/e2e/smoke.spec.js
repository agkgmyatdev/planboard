import { test, expect } from "@playwright/test";

// Verify that the application starts successfully.
test("renders the login page", async ({ page }) => {
	// Navigate to the public login route.
	await page.goto("/login");

	// Verify the main page heading.
	await expect(
		page.getByRole("heading", {
			name: "Welcome back",
			level: 1,
		}),
	).toBeVisible();

	// Verify the email input.
	await expect(page.getByLabel("Email", { exact: true })).toBeVisible();

	// Verify the password input.
	await expect(page.getByLabel("Password", { exact: true })).toBeVisible();

	// Verify the Google authentication control.
	await expect(
		page.getByRole("button", {
			name: "Sign in with Google",
			exact: true,
		}),
	).toBeVisible();
});
