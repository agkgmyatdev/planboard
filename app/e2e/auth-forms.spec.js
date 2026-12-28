import { test, expect } from "./fixtures/test.js";

// Verify errors are visible and associated with the correct input.
async function expectFieldError(page, label, message) {
	const field = page.getByLabel(label, { exact: true });

	await expect(field).toHaveAttribute("aria-invalid", "true");

	await expect(page.getByText(message, { exact: true })).toBeVisible();

	await expect(field).toHaveAccessibleDescription(
		new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
	);
}

// Login form validation tests.
test.describe("Login validation", () => {
	test("rejects empty credentials", async ({ page }) => {
		await page.goto("/login");

		await page
			.getByRole("button", {
				name: "Log in",
				exact: true,
			})
			.click();

		await expectFieldError(page, "Email", "Email is required");

		await expectFieldError(page, "Password", "Password is required");

		await expect(page).toHaveURL("/login");
	});

	test("rejects malformed email on keyboard submission", async ({ page }) => {
		await page.goto("/login");

		await page.getByLabel("Email", { exact: true }).fill("invalid-email");

		const password = page.getByLabel("Password", {
			exact: true,
		});

		await password.fill("test-only-password");

		// Submit the form using the keyboard.
		await password.press("Enter");

		await expectFieldError(page, "Email", "Enter a valid email address");

		await expect(page).toHaveURL("/login");
	});
});

// Registration form validation tests.
test.describe("Registration validation", () => {
	test("rejects an empty registration form", async ({ page }) => {
		await page.goto("/register");

		await page.getByRole("button", { name: "Create account" }).click();

		await expectFieldError(
			page,
			"Name",
			"Name must be at least 2 characters",
		);

		await expectFieldError(page, "Email", "Email is required");

		await expectFieldError(page, "Password", "Use at least 12 characters.");

		await expect(page).toHaveURL("/register");
	});

	test("rejects invalid registration fields", async ({ page }) => {
		await page.goto("/register");

		await page.getByLabel("Name", { exact: true }).fill("A");

		await page.getByLabel("Email", { exact: true }).fill("invalid-email");

		await page.getByLabel("Password", { exact: true }).fill("short");

		await page.getByRole("button", { name: "Create account" }).click();

		await expectFieldError(
			page,
			"Name",
			"Name must be at least 2 characters",
		);

		await expectFieldError(page, "Email", "Enter a valid email address");

		await expectFieldError(page, "Password", "Use at least 12 characters.");

		await expect(page).toHaveURL("/register");
	});

	test("rejects oversized registration fields", async ({ page }) => {
		await page.goto("/register");

		await page.getByLabel("Name", { exact: true }).fill("A".repeat(51));

		await page
			.getByLabel("Email", { exact: true })
			.fill("test@example.com");

		await page
			.getByLabel("Password", { exact: true })
			.fill("a".repeat(129));

		await page.getByRole("button", { name: "Create account" }).click();

		await expectFieldError(
			page,
			"Name",
			"Name must be at most 50 characters",
		);

		await expectFieldError(
			page,
			"Password",
			"Please use 128 characters or fewer.",
		);

		await expect(page).toHaveURL("/register");
	});
});

// Password recovery form validation tests.
test.describe("Password recovery validation", () => {
	test("rejects an empty email", async ({ page }) => {
		await page.goto("/forgot-password");

		await page.getByRole("button", { name: "Send reset link" }).click();

		await expectFieldError(page, "Email", "Email is required");

		await expect(page).toHaveURL("/forgot-password");
	});

	test("rejects malformed email", async ({ page }) => {
		await page.goto("/forgot-password");

		await page.getByLabel("Email", { exact: true }).fill("invalid-email");

		await page.getByRole("button", { name: "Send reset link" }).click();

		await expectFieldError(page, "Email", "Enter a valid email address");

		await expect(page).toHaveURL("/forgot-password");
	});
});

// Verify password visibility on both authentication pages.
test.describe("Password visibility", () => {
	for (const route of ["/login", "/register"]) {
		test(`toggles and hides passwords on ${route}`, async ({ page }) => {
			await page.goto(route);

			const password = page.getByLabel("Password", {
				exact: true,
			});

			await password.fill("test-only-password");

			// Passwords must be hidden by default.
			await expect(password).toHaveAttribute("type", "password");

			// Reveal the password with the keyboard.
			const show = page.getByRole("button", {
				name: "Show password",
			});

			await password.press("Tab");

			await expect(show).toBeFocused();

			await show.press("Space");

			await expect(password).toHaveAttribute("type", "text");

			await expect(password).toHaveValue("test-only-password");

			// Hide the password explicitly.
			await page.getByRole("button", { name: "Hide password" }).click();

			await expect(password).toHaveAttribute("type", "password");

			// Hide the password when focus leaves the field.
			await show.click();

			await expect(password).toHaveAttribute("type", "text");

			await page.getByLabel("Email", { exact: true }).focus();

			await expect(password).toHaveAttribute("type", "password");

			await expect(password).toHaveValue("test-only-password");
		});
	}
});
