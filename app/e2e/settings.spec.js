import { test, expect } from "./fixtures/workspace.js";

const originalName = "PlanBoard Tester";

// Locate the profile form independently of the security form.
function profileForm(page) {
	return page.locator("form").filter({
		has: page.getByLabel("Full name", { exact: true }),
	});
}

// Return profile mutation requests.
function profileWrites(workspace) {
	return workspace.profileRequests.filter(({ method }) => method !== "GET");
}

// Sign in before each settings test.
test.beforeEach(async ({ page, workspace }) => {
	await workspace.signIn("/settings");

	await expect(
		page.getByRole("heading", {
			name: "Account Settings",
			level: 1,
		}),
	).toBeVisible();

	await expect(profileForm(page).getByLabel("Full name")).toHaveValue(
		originalName,
	);
});

// Ensure settings tests do not modify unrelated resources.
test.afterEach(({ workspace }) => {
	expect(workspace.accountRequests).toEqual([]);

	expect(
		workspace.projectRequests.every(({ method }) => method === "GET"),
	).toBe(true);

	expect(workspace.taskRequests.every(({ method }) => method === "GET")).toBe(
		true,
	);
});

// Test 1: Display profile and account security information.
test("renders profile and verified account security", async ({
	page,
	workspace,
}) => {
	await expect(
		page.getByRole("heading", {
			name: "Profile",
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByText(workspace.profile.email, {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByText("Your email address is verified."),
	).toBeVisible();

	await expect(
		page.getByText("Email & Password", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByRole("heading", {
			name: "Change password",
		}),
	).toBeVisible();

	await expect(
		page.getByRole("heading", {
			name: "Danger Zone",
		}),
	).toBeVisible();

	const form = profileForm(page);

	await expect(
		form.getByRole("button", {
			name: "Save changes",
		}),
	).toBeDisabled();

	await expect(
		form.getByRole("button", {
			name: "Reset",
		}),
	).toBeDisabled();

	expect(profileWrites(workspace)).toEqual([]);
});

// Test 2: Prevent invalid profile submissions.
test("rejects blank and overlong profile names", async ({
	page,
	workspace,
}) => {
	const form = profileForm(page);

	const name = form.getByLabel("Full name");

	const save = form.getByRole("button", {
		name: "Save changes",
	});

	// Reject an empty normalized name.
	await name.fill("   ");

	await expect(
		form.getByText("Name is required", {
			exact: true,
		}),
	).toBeVisible();

	await expect(name).toHaveAttribute("aria-invalid", "true");

	await expect(save).toBeDisabled();

	// Reject a name exceeding the maximum length.
	await name.fill("a".repeat(51));

	await expect(
		form.getByText("Name must be at most 50 characters", {
			exact: true,
		}),
	).toBeVisible();

	await expect(save).toBeDisabled();

	expect(profileWrites(workspace)).toEqual([]);
});

// Test 3: Restore the last saved profile values.
test("resets an unsaved profile edit", async ({ page, workspace }) => {
	const form = profileForm(page);

	await form.getByLabel("Full name").fill("Unsaved name");

	await expect(
		form.getByRole("button", {
			name: "Save changes",
		}),
	).toBeEnabled();

	await form
		.getByRole("button", {
			name: "Reset",
		})
		.click();

	await expect(form.getByLabel("Full name")).toHaveValue(originalName);

	await expect(
		form.getByRole("button", {
			name: "Save changes",
		}),
	).toBeDisabled();

	expect(profileWrites(workspace)).toEqual([]);
});

// Test 4: Skip unnecessary profile mutations.
test("skips saving an unchanged normalized name", async ({
	page,
	workspace,
}) => {
	const form = profileForm(page);

	await form.getByLabel("Full name").fill(`  ${originalName}  `);

	await form
		.getByRole("button", {
			name: "Save changes",
		})
		.click();

	await expect(form.getByLabel("Full name")).toHaveValue(originalName);

	await expect(
		form.getByRole("button", {
			name: "Save changes",
		}),
	).toBeDisabled();

	expect(profileWrites(workspace)).toEqual([]);
});

// Test 5: Save the profile and synchronize the active interface.
test("saves only the normalized name and persists the updated profile", async ({
	page,
	workspace,
}) => {
	const form = profileForm(page);

	const updatedName = "Updated Tester";

	await form.getByLabel("Full name").fill(`  ${updatedName}  `);

	await form
		.getByRole("button", {
			name: "Save changes",
		})
		.click();

	// Confirm the successful mutation.
	await expect(
		page.getByText("Profile updated successfully.", {
			exact: true,
		}),
	).toBeVisible();

	await expect(form.getByLabel("Full name")).toHaveValue(updatedName);

	await expect(
		form.getByRole("button", {
			name: "Save changes",
		}),
	).toBeDisabled();

	// Verify the updated visible and accessible account menu name.
	const accountMenu = page.getByRole("button", {
		name: `${updatedName}, open account menu`,
		exact: true,
	});

	await expect(accountMenu).toContainText(updatedName);

	await expect(accountMenu).toHaveAccessibleName(
		`${updatedName}, open account menu`,
	);

	// Verify that only the supported name field is sent.
	expect(profileWrites(workspace)).toEqual([
		{
			method: "PATCH",
			body: {
				name: updatedName,
			},
		},
	]);

	expect(workspace.profile.name).toBe(updatedName);

	// Verify profile persistence during client navigation.
	await page
		.getByRole("link", {
			name: "Back to dashboard",
		})
		.click();

	await expect(page).toHaveURL("/");

	// Open the menu using the updated accessible name.
	await page
		.getByRole("button", {
			name: `${updatedName}, open account menu`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: "Account Settings",
		})
		.click();

	await expect(page).toHaveURL("/settings");

	await expect(form.getByLabel("Full name")).toHaveValue(updatedName);

	// Verify the saved profile is restored after reload.
	await page.reload();

	await expect(form.getByLabel("Full name")).toHaveValue(updatedName);

	await expect(
		page.getByRole("button", {
			name: `${updatedName}, open account menu`,
			exact: true,
		}),
	).toBeVisible();

	expect(profileWrites(workspace)).toHaveLength(1);
});

// Test 6: Validate password changes without modifying credentials.
test("validates and resets the password change form without authentication writes", async ({
	page,
	workspace,
}) => {
	const form = page.locator("form").filter({
		has: page.getByLabel("New password", {
			exact: true,
		}),
	});

	const before = workspace.firebaseRequests.length;

	// Reject missing password values.
	await form
		.getByRole("button", {
			name: "Change password",
			exact: true,
		})
		.click();

	await expect(
		form.getByText("Current password is required", {
			exact: true,
		}),
	).toBeVisible();

	// Reject mismatched password confirmation.
	await form
		.getByLabel("Current password", {
			exact: true,
		})
		.fill("test-only-password");

	await form
		.getByLabel("New password", {
			exact: true,
		})
		.fill("new-test-password");

	await form
		.getByLabel("Confirm new password", {
			exact: true,
		})
		.fill("different-password");

	await form
		.getByRole("button", {
			name: "Change password",
			exact: true,
		})
		.click();

	await expect(
		form.getByText("Passwords do not match", {
			exact: true,
		}),
	).toBeVisible();

	// Clear unsaved password values.
	await form
		.getByRole("button", {
			name: "Reset",
			exact: true,
		})
		.click();

	for (const label of [
		"Current password",
		"New password",
		"Confirm new password",
	]) {
		await expect(
			form.getByLabel(label, {
				exact: true,
			}),
		).toHaveValue("");
	}

	expect(workspace.firebaseRequests).toHaveLength(before);

	expect(profileWrites(workspace)).toEqual([]);
});

// Test 7: Cancel account deletion and clear sensitive data.
test("cancels account deletion and clears sensitive fields", async ({
	page,
	workspace,
}) => {
	const trigger = page.getByRole("button", {
		name: "Delete account",
		exact: true,
	});

	await trigger.click();

	const dialog = page.getByRole("alertdialog", {
		name: "Delete your account?",
	});

	await expect(dialog).toBeVisible();

	// Ensure the dialog identifies the correct account.
	await expect(
		dialog.getByText(workspace.profile.email, {
			exact: true,
		}),
	).toBeVisible();

	await dialog.getByLabel("Type DELETE to confirm").fill("DELETE");

	await dialog.getByLabel("Current password").fill("test-only-password");

	// Cancel without sending a deletion request.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toHaveCount(0);

	// Reopen and verify that sensitive inputs were cleared.
	await trigger.click();

	await expect(dialog.getByLabel("Type DELETE to confirm")).toHaveValue("");

	await expect(dialog.getByLabel("Current password")).toHaveValue("");

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	// Restore keyboard focus to the original trigger.
	await expect(trigger).toBeFocused();

	expect(profileWrites(workspace)).toEqual([]);
});
