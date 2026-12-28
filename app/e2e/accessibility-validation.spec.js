import { test, expect } from "./fixtures/workspace.js";

// Verify a visible error without a redundant field live region.
async function expectFieldError(page, fieldId, message) {
	const field = page.locator(`#${fieldId}`);

	const error = page.locator(`#${fieldId}-error`);

	await expect(field).toHaveAttribute(
		"aria-invalid",
		"true",
	);

	await expect(error).toBeVisible();

	await expect(error).toHaveText(message);

	// Preserve the accessible error description.
	await expect(field).toHaveAccessibleDescription(
		new RegExp(message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
	);

	// Prevent repeated field-level live announcements.
	await expect(error).not.toHaveAttribute(
		"aria-live",
		"polite",
	);

	await expect(error).not.toHaveAttribute(
		"role",
		"alert",
	);
}

// Verify the login form validation announcement.
test("announces login validation without repeating field messages", async ({
	page,
}) => {
	await page.goto("/login");

	const status = page.locator('[data-slot="auth-validation-status"]');

	// Verify that the live region exists before submission.
	await expect(status).toHaveText("");

	await expect(status).toHaveAttribute("role", "status");

	await page
		.getByRole("button", {
			name: "Log in",
			exact: true,
		})
		.click();

	await expectFieldError(page, "email", "Email is required");

	await expectFieldError(page, "password", "Password is required");

	// Verify the shared announcement.
	await expect(status).toHaveText(
		"2 fields need attention. Review the marked fields.",
	);

	// Preserve first-invalid-field focus.
	await expect(
		page.getByLabel("Email", {
			exact: true,
		}),
	).toBeFocused();
});

// Verify registration validation and password help text.
test("preserves registration error descriptions and help text", async ({
	page,
}) => {
	await page.goto("/register");

	await page
		.getByRole("button", {
			name: "Create account",
			exact: true,
		})
		.click();

	await expectFieldError(page, "name", "Name must be at least 2 characters");

	await expectFieldError(page, "email", "Email is required");

	await expectFieldError(page, "password", "Use at least 12 characters.");

	const password = page.getByLabel("Password", {
		exact: true,
	});

	// Preserve both password requirements and validation errors.
	await expect(password).toHaveAttribute(
		"aria-describedby",
		"register-password-hint password-error",
	);

	await expect(
		page.locator('[data-slot="auth-validation-status"]'),
	).toHaveText("3 fields need attention. Review the marked fields.");

	await expect(
		page.getByLabel("Name", {
			exact: true,
		}),
	).toBeFocused();
});

// Verify password recovery validation.
test("announces password recovery validation", async ({ page }) => {
	await page.goto("/forgot-password");

	await page
		.getByRole("button", {
			name: "Send reset link",
			exact: true,
		})
		.click();

	await expectFieldError(page, "email", "Email is required");

	await expect(
		page.locator('[data-slot="auth-validation-status"]'),
	).toHaveText("One field needs attention. Review the marked field.");

	await expect(
		page.getByLabel("Email", {
			exact: true,
		}),
	).toBeFocused();
});

// Verify that validation feedback updates after correcting a field.
test("updates validation feedback when fields are corrected", async ({
	page,
}) => {
	await page.goto("/login");

	const submit = page.getByRole("button", {
		name: "Log in",
		exact: true,
	});

	const status = page.locator('[data-slot="auth-validation-status"]');

	await submit.click();

	await expect(status).toHaveText(
		"2 fields need attention. Review the marked fields.",
	);

	// Correct only the email field.
	await page
		.getByLabel("Email", {
			exact: true,
		})
		.fill("tester@example.invalid");

	await expect(status).toHaveText(
		"One field needs attention. Review the marked field.",
	);

	await expectFieldError(page, "password", "Password is required");

	// Ensure that corrected fields no longer expose an error.
	await expect(
		page.getByLabel("Email", {
			exact: true,
		}),
	).not.toHaveAttribute("aria-invalid", "true");
});

// Verify that asynchronous field errors remain accessible.
test("announces server validation errors", async ({ page }) => {
	// Simulate a Firebase validation failure without real network access.
	await page.route(
		(url) =>
			url.origin === "https://identitytoolkit.googleapis.com" &&
			url.pathname === "/v1/accounts:signInWithPassword",

		async (route) => {
			if (route.request().method() === "OPTIONS") {
				return route.fallback();
			}

			await route.fulfill({
				status: 400,

				headers: {
					"access-control-allow-origin": "http://127.0.0.1:4173",
				},

				json: {
					error: {
						code: 400,
						message: "INVALID_EMAIL",
					},
				},
			});
		},
	);

	await page.goto("/login");

	await page
		.getByLabel("Email", {
			exact: true,
		})
		.fill("tester@example.invalid");

	await page
		.getByLabel("Password", {
			exact: true,
		})
		.fill("test-only-password");

	await page
		.getByRole("button", {
			name: "Log in",
			exact: true,
		})
		.click();

	await expectFieldError(
		page,
		"email",
		"Please enter a valid email address.",
	);

	await expect(
		page.locator('[data-slot="auth-validation-status"]'),
	).toHaveText("One field needs attention. Review the marked field.");

	await expect(page).toHaveURL("/login");
});
