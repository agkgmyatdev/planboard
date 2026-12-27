import { test, expect } from "./fixtures/test.js";

test.describe("Public routes", () => {
	// Verify that visitors can open the registration page directly.
	test("renders the registration form", async ({ page }) => {
		await page.goto("/register");

		await expect(
			page.getByRole("heading", {
				name: "Create your account",
				level: 1,
			}),
		).toBeVisible();

		await expect(page.getByLabel("Name", { exact: true })).toBeVisible();

		await expect(page.getByLabel("Email", { exact: true })).toBeVisible();

		await expect(
			page.getByLabel("Password", { exact: true }),
		).toBeVisible();

		await expect(
			page.getByRole("button", {
				name: "Create account",
				exact: true,
			}),
		).toBeVisible();
	});

	// Verify the password recovery screen without sending an email.
	test("renders the password reset form", async ({ page }) => {
		await page.goto("/forgot-password");

		await expect(
			page.getByRole("heading", {
				name: "Reset your password",
				level: 1,
			}),
		).toBeVisible();

		await expect(page.getByLabel("Email", { exact: true })).toBeVisible();

		await expect(
			page.getByRole("button", {
				name: "Send reset link",
				exact: true,
			}),
		).toBeVisible();
	});

	// Verify navigation between the login and registration screens.
	test("navigates between login and registration", async ({ page }) => {
		await page.goto("/login");

		await page
			.getByRole("link", {
				name: "Register",
				exact: true,
			})
			.click();

		await expect(page).toHaveURL("/register");

		await page
			.getByRole("link", {
				name: "Log in",
				exact: true,
			})
			.click();

		await expect(page).toHaveURL("/login");

		await expect(
			page.getByRole("heading", {
				name: "Welcome back",
				level: 1,
			}),
		).toBeVisible();
	});

	// Verify password recovery navigation and its return link.
	test("navigates between login and password recovery", async ({ page }) => {
		await page.goto("/login");

		await page
			.getByRole("link", {
				name: "Forgot password?",
			})
			.click();

		await expect(page).toHaveURL("/forgot-password");

		await page
			.getByRole("link", {
				name: "Back to log in",
			})
			.click();

		await expect(page).toHaveURL("/login");

		await expect(
			page.getByRole("heading", {
				name: "Welcome back",
				level: 1,
			}),
		).toBeVisible();
	});

	// Verify that unknown routes provide a safe recovery action.
	test("renders the not found page", async ({ page }) => {
		await page.goto("/unknown-planboard-route");

		await expect(
			page.getByRole("heading", {
				name: "Page not found",
				level: 1,
			}),
		).toBeVisible();

		await expect(
			page.getByRole("link", {
				name: "Back to dashboard",
			}),
		).toHaveAttribute("href", "/");
	});
});
