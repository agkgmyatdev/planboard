import { test, expect } from "./fixtures/workspace.js";

// Define representative responsive viewports.
const viewports = [
	{
		name: "desktop",
		width: 1440,
		height: 900,
	},
	{
		name: "tablet",
		width: 768,
		height: 1024,
	},
	{
		name: "mobile",
		width: 320,
		height: 640,
	},
];

// Cover both supported appearance modes.
const themes = ["light", "dark"];

// Locate an individual settings card.
function getCard(page, name) {
	const main = page.getByRole("main");

	return main.locator('[data-slot="card"]').filter({
		has: page.getByRole("heading", {
			name,
			exact: true,
			level: 2,
		}),
	});
}

// Verify the active application theme.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Resolve a theme token using the browser's CSS engine.
async function resolveThemeColor(page, token, property = "background-color") {
	return page.evaluate(
		({ token, property }) => {
			const element = document.createElement("div");

			element.style.setProperty(property, `var(${token})`);

			document.body.appendChild(element);

			const color = getComputedStyle(element).getPropertyValue(property);

			element.remove();

			return color;
		},
		{ token, property },
	);
}

// Verify that a control has sufficient interaction height.
async function expectControlHeight(locator) {
	await expect(locator).toBeVisible();

	await expect
		.poll(async () => {
			const box = await locator.boundingBox();

			return box?.height ?? 0;
		})
		.toBeGreaterThanOrEqual(44);
}

// Prevent horizontal overflow across the workspace.
async function expectNoHorizontalOverflow(page) {
	await expect
		.poll(() =>
			page.evaluate(() => {
				return (
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth + 1
				);
			}),
		)
		.toBe(true);
}

// Keep a dialog inside the visible viewport.
async function expectDialogWithinViewport(page, dialog) {
	const viewport = page.viewportSize();

	await expect(dialog).toBeVisible();

	await expect
		.poll(async () => {
			const box = await dialog.boundingBox();

			if (!box || !viewport) return false;

			return (
				box.x >= -1 &&
				box.y >= -1 &&
				box.x + box.width <= viewport.width + 1 &&
				box.y + box.height <= viewport.height + 1
			);
		})
		.toBe(true);

	// Prevent horizontal overflow inside the dialog.
	await expect
		.poll(() =>
			dialog.evaluate(
				(element) => element.scrollWidth <= element.clientWidth + 1,
			),
		)
		.toBe(true);
}

// Select a theme through the authenticated account menu.
async function selectTheme(page, workspace, label) {
	await page
		.getByRole("button", {
			name: `${workspace.profile.name}, open account menu`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitemradio", {
			name: label,
			exact: true,
		})
		.click();

	await expect(page.getByRole("menu")).toBeHidden();
}

// Verify the settings page has finished rendering.
async function expectSettingsReady(page) {
	await expect(
		page.getByRole("heading", {
			name: "Account Settings",
			exact: true,
			level: 1,
		}),
	).toBeVisible();

	await expect(
		getCard(page, "Security").getByText("Your email address is verified.", {
			exact: true,
		}),
	).toBeVisible();
}

// Verify the settings cards use the active theme.
async function expectCardSurfaces(page) {
	const cardColor = await resolveThemeColor(page, "--card");

	const verifiedColor = await resolveThemeColor(page, "--task-done", "color");

	const destructiveColor = await resolveThemeColor(
		page,
		"--destructive",
		"color",
	);

	for (const name of ["Profile", "Security", "Danger Zone"]) {
		const card = getCard(page, name);

		await expect(card).toBeVisible();

		await expect(card).toHaveCSS("background-color", cardColor);
	}

	// Verify semantic email verification colors.
	await expect(
		getCard(page, "Security").getByText("Verified", {
			exact: true,
		}),
	).toHaveCSS("color", verifiedColor);

	// Verify semantic destructive action colors.
	const dangerCard = getCard(page, "Danger Zone");

	await expect(
		dangerCard.getByRole("heading", {
			name: "Danger Zone",
			exact: true,
		}),
	).toHaveCSS("color", destructiveColor);

	await expect(
		dangerCard.getByRole("button", {
			name: "Delete account",
			exact: true,
		}),
	).toHaveCSS("color", destructiveColor);
}

// Open the secure account deletion confirmation.
async function openDeleteDialog(page) {
	await getCard(page, "Danger Zone")
		.getByRole("button", {
			name: "Delete account",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("alertdialog", {
		name: "Delete your account?",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	return dialog;
}

// Cancel account deletion without performing a mutation.
async function cancelDeleteDialog(dialog) {
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();
}

// Capture actual rendered settings colors.
async function readSettingsColors(page) {
	const profileCard = getCard(page, "Profile");

	const securityCard = getCard(page, "Security");

	const dangerCard = getCard(page, "Danger Zone");

	const readBackground = (locator) =>
		locator.evaluate(
			(element) => getComputedStyle(element).backgroundColor,
		);

	const readForeground = (locator) =>
		locator.evaluate((element) => getComputedStyle(element).color);

	return {
		background: await readBackground(page.locator("body")),

		profile: await readBackground(profileCard),

		security: await readBackground(securityCard),

		danger: await readBackground(dangerCard),

		verified: await readForeground(
			securityCard.getByText("Verified", {
				exact: true,
			}),
		),

		destructive: await readForeground(
			dangerCard.getByRole("heading", {
				name: "Danger Zone",
				exact: true,
			}),
		),
	};
}

// Ensure appearance tests never modify account data.
test.afterEach(({ workspace }) => {
	expect(workspace.accountRequests).toEqual([]);

	expect(
		workspace.profileRequests.filter(({ method }) => method !== "GET"),
	).toEqual([]);

	expect(
		workspace.projectRequests.filter(({ method }) => method !== "GET"),
	).toEqual([]);

	expect(
		workspace.taskRequests.filter(({ method }) => method !== "GET"),
	).toEqual([]);
});

// Verify responsive settings layouts in both themes.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders settings in ${theme} mode on ${viewport.name}`, async ({
			page,
			workspace,
		}) => {
			// Configure the target viewport.
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			// Apply a deterministic appearance.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Open the isolated settings workspace.
			await workspace.signIn("/settings");

			await expectSettingsReady(page);

			await expectTheme(page, theme);

			const main = page.getByRole("main");

			// Verify the settings navigation.
			await expect(
				main.getByRole("link", {
					name: "Back to dashboard",
					exact: true,
				}),
			).toHaveAttribute("href", "/");

			// Verify all settings cards are available.
			await expect(main.locator('[data-slot="card"]')).toHaveCount(3);

			await expectCardSurfaces(page);

			// Verify the profile card.
			const profileCard = getCard(page, "Profile");

			await expect(
				profileCard.getByText(workspace.profile.name, { exact: true }),
			).toBeVisible();

			await expect(
				profileCard.getByText(workspace.profile.email, { exact: true }),
			).toBeVisible();

			const fullName = profileCard.getByLabel("Full name", {
				exact: true,
			});

			await expect(fullName).toHaveValue(workspace.profile.name);

			const saveButton = profileCard.getByRole("button", {
				name: "Save changes",
				exact: true,
			});

			const resetButton = profileCard.getByRole("button", {
				name: "Reset",
				exact: true,
			});

			// Verify initial profile action states.
			await expect(saveButton).toBeDisabled();

			await expect(resetButton).toBeDisabled();

			await expectControlHeight(saveButton);

			await expectControlHeight(resetButton);

			// Verify unsaved profile changes can be reset.
			await fullName.fill("Unsaved profile name");

			await expect(saveButton).toBeEnabled();

			await resetButton.click();

			await expect(fullName).toHaveValue(workspace.profile.name);

			await expect(saveButton).toBeDisabled();

			// Verify the security card.
			const securityCard = getCard(page, "Security");

			await expect(
				securityCard.getByText("Email & Password", { exact: true }),
			).toBeVisible();

			await expect(
				securityCard.getByRole("heading", {
					name: "Change password",
					exact: true,
				}),
			).toBeVisible();

			// Verify sensitive password input attributes.
			for (const label of [
				"Current password",
				"New password",
				"Confirm new password",
			]) {
				const passwordInput = securityCard.getByLabel(label, {
					exact: true,
				});

				await expect(passwordInput).toBeVisible();

				await expect(passwordInput).toHaveAttribute("type", "password");
			}

			await expectControlHeight(
				securityCard.getByRole("button", {
					name: "Change password",
					exact: true,
				}),
			);

			await expectControlHeight(
				securityCard.getByRole("button", {
					name: "Reset",
					exact: true,
				}),
			);

			// Verify the destructive action trigger.
			const dangerCard = getCard(page, "Danger Zone");

			const deleteButton = dangerCard.getByRole("button", {
				name: "Delete account",
				exact: true,
			});

			await expectControlHeight(deleteButton);

			// Verify page layout before opening the dialog.
			await expectNoHorizontalOverflow(page);

			// Verify the account deletion dialog.
			const dialog = await openDeleteDialog(page);

			const popoverColor = await resolveThemeColor(page, "--popover");

			await expect(dialog).toHaveCSS("background-color", popoverColor);

			await expect(
				dialog.getByText(workspace.profile.email, { exact: true }),
			).toBeVisible();

			const confirmation = dialog.getByLabel("Type DELETE to confirm", {
				exact: true,
			});

			const currentPassword = dialog.getByLabel("Current password", {
				exact: true,
			});

			const cancelButton = dialog.getByRole("button", {
				name: "Cancel",
				exact: true,
			});

			const confirmButton = dialog.getByRole("button", {
				name: "Verify and delete",
				exact: true,
			});

			// Preserve safe initial keyboard focus.
			await expect(cancelButton).toBeFocused();

			await expect(confirmation).toHaveValue("");

			await expect(currentPassword).toHaveValue("");

			await expect(currentPassword).toHaveAttribute("type", "password");

			await expectControlHeight(cancelButton);

			await expectControlHeight(confirmButton);

			// Verify the dialog remains inside the viewport.
			await expectDialogWithinViewport(page, dialog);

			// Enter disposable values without submitting.
			await confirmation.fill("DELETE");

			await currentPassword.fill("disposable-test-password");

			await cancelDeleteDialog(dialog);

			// Verify cancellation restores focus.
			await expect(deleteButton).toBeFocused();

			// Verify sensitive values are removed on reopen.
			const reopenedDialog = await openDeleteDialog(page);

			await expect(
				reopenedDialog.getByLabel("Type DELETE to confirm", {
					exact: true,
				}),
			).toHaveValue("");

			await expect(
				reopenedDialog.getByLabel("Current password", { exact: true }),
			).toHaveValue("");

			await cancelDeleteDialog(reopenedDialog);

			// Verify final layout integrity.
			await expectNoHorizontalOverflow(page);
		});
	}
}

// Verify all settings surfaces follow the selected theme.
test("updates settings surfaces and preserves the selected theme", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/settings");

	await expectSettingsReady(page);

	// Start with light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectCardSurfaces(page);

	const lightColors = await readSettingsColors(page);

	// Switch all settings surfaces to dark appearance.
	await selectTheme(page, workspace, "Dark");

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	await expect
		.poll(async () => {
			const darkColors = await readSettingsColors(page);

			return Object.keys(lightColors).every(
				(key) => darkColors[key] !== lightColors[key],
			);
		})
		.toBe(true);

	// Verify the selected preference is persisted.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("dark");

	// Verify dark appearance after reloading.
	await page.reload();

	await expectSettingsReady(page);

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	// Restore the original light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectCardSurfaces(page);

	await expect.poll(() => readSettingsColors(page)).toEqual(lightColors);

	await expectNoHorizontalOverflow(page);
});

// Verify the Google-only settings presentation.
test("renders Google-only account security and password setup", async ({
	page,
	workspace,
}) => {
	// Simulate a verified Google-only provider identity.
	workspace.providerIds = ["google.com"];

	await page.setViewportSize({
		width: 320,
		height: 640,
	});

	await workspace.signIn("/settings");

	await expectSettingsReady(page);

	const securityCard = getCard(page, "Security");

	await expect(
		securityCard.getByText("Google", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		securityCard.getByText("Email & Password", {
			exact: true,
		}),
	).toHaveCount(0);

	await expect(
		securityCard.getByRole("heading", {
			name: "Set password",
			exact: true,
		}),
	).toBeVisible();

	await expect(
		securityCard.getByRole("heading", {
			name: "Change password",
			exact: true,
		}),
	).toHaveCount(0);

	// Verify current password is not required.
	await expect(
		securityCard.getByLabel("Current password", {
			exact: true,
		}),
	).toHaveCount(0);

	const newPassword = securityCard.getByLabel("New password", {
		exact: true,
	});

	const confirmPassword = securityCard.getByLabel("Confirm new password", {
		exact: true,
	});

	await expect(newPassword).toHaveAttribute("type", "password");

	await expect(confirmPassword).toHaveAttribute("type", "password");

	await expect(
		securityCard.getByText(
			"You will be asked to verify your Google account before setting a password.",
			{ exact: true },
		),
	).toBeVisible();

	await expectControlHeight(
		securityCard.getByRole("button", {
			name: "Set password",
			exact: true,
		}),
	);

	// Verify password setup values can be cleared.
	await newPassword.fill("disposable-test-password");

	await confirmPassword.fill("disposable-test-password");

	await securityCard
		.getByRole("button", {
			name: "Reset",
			exact: true,
		})
		.click();

	await expect(newPassword).toHaveValue("");

	await expect(confirmPassword).toHaveValue("");

	// Verify the Google-only deletion confirmation.
	const dialog = await openDeleteDialog(page);

	await expect(
		dialog.getByLabel("Current password", {
			exact: true,
		}),
	).toHaveCount(0);

	await expect(
		dialog.getByText(
			"You will be asked to verify your existing Google account.",
			{ exact: true },
		),
	).toBeVisible();

	await expectDialogWithinViewport(page, dialog);

	await cancelDeleteDialog(dialog);

	await expectNoHorizontalOverflow(page);
});

// Verify switching linked providers removes sensitive values.
test("clears passwords when switching account verification methods", async ({
	page,
	workspace,
}) => {
	// Simulate an account with both providers linked.
	workspace.providerIds = ["password", "google.com"];

	await page.setViewportSize({
		width: 320,
		height: 640,
	});

	await workspace.signIn("/settings");

	await expectSettingsReady(page);

	const securityCard = getCard(page, "Security");

	await expect(
		securityCard.getByText("Email & Password", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		securityCard.getByText("Google", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		securityCard.getByRole("heading", {
			name: "Change password",
			exact: true,
		}),
	).toBeVisible();

	const dialog = await openDeleteDialog(page);

	const passwordMethod = dialog.getByRole("radio", {
		name: "Email & Password",
		exact: true,
	});

	const googleMethod = dialog.getByRole("radio", {
		name: "Google",
		exact: true,
	});

	const currentPassword = dialog.getByLabel("Current password", {
		exact: true,
	});

	const googleHint = dialog.getByText(
		"You will be asked to verify your existing Google account.",
		{ exact: true },
	);

	// Verify password authentication is the default.
	await expect(passwordMethod).toBeChecked();

	await currentPassword.fill("disposable-test-password");

	// Switch to Google verification.
	await googleMethod.check();

	await expect(googleMethod).toBeChecked();

	await expect(currentPassword).toHaveCount(0);

	await expect(googleHint).toBeVisible();

	// Switch back without restoring the old password.
	await passwordMethod.check();

	await expect(passwordMethod).toBeChecked();

	await expect(currentPassword).toHaveValue("");

	await expect(googleHint).toHaveCount(0);

	await expectDialogWithinViewport(page, dialog);

	await cancelDeleteDialog(dialog);

	await expectNoHorizontalOverflow(page);
});
