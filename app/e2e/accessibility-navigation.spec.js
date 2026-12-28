import { test, expect } from "./fixtures/workspace.js";

test("shows an outline on keyboard focus in forced colors", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" });
	await page.goto("/login");

	const login = page.getByRole("button", { name: "Log in", exact: true });
	await expect(login).toHaveCSS("outline-style", "none");

	await page.getByRole("link", { name: "Forgot password?" }).focus();
	await page.keyboard.press("Tab");

	await expect(login).toBeFocused();
	await expect(login).toHaveCSS("outline-style", "solid");
	await expect(login).toHaveCSS("outline-width", "2px");
	await expect(login).toHaveCSS("outline-offset", "2px");
});

// Define desktop and mobile test viewports.
const viewports = [
	{
		name: "desktop",
		width: 1280,
		height: 800,
	},
	{
		name: "mobile",
		width: 375,
		height: 812,
	},
];

for (const viewport of viewports) {
	test(`account menu includes the username in ${viewport.name} mode`, async ({
		page,
		workspace,
	}) => {
		// Configure the target viewport.
		await page.setViewportSize({
			width: viewport.width,
			height: viewport.height,
		});

		// Open the isolated authenticated workspace.
		await workspace.signIn("/projects");

		// Resolve the authenticated user's display name.
		const displayName = workspace.profile.name;

		const expectedName = `${displayName}, open account menu`;

		// Locate the account menu by its complete accessible name.
		const accountMenu = page.getByRole("button", {
			name: expectedName,
			exact: true,
		});

		await expect(accountMenu).toBeVisible();

		// Verify that the accessible name includes the visible label.
		await expect(accountMenu).toHaveAccessibleName(expectedName);

		// The username is visually displayed on desktop.
		const visibleName = accountMenu.getByText(displayName, {
			exact: true,
		});

		if (viewport.name === "desktop") {
			await expect(visibleName).toBeVisible();
		} else {
			// Preserve the accessible name on compact screens.
			await expect(visibleName).toBeHidden();
		}

		// Verify that keyboard activation opens the account menu.
		await accountMenu.focus();

		await expect(accountMenu).toBeFocused();

		await accountMenu.press("Enter");

		const settingsItem = page.getByRole("menuitem", {
			name: "Account Settings",
			exact: true,
		});

		await expect(settingsItem).toBeVisible();

		// Verify that Escape dismisses the account menu.
		await page.keyboard.press("Escape");

		await expect(settingsItem).toBeHidden();

		// Verify restoration of keyboard focus.
		await expect(accountMenu).toBeFocused();
	});
}
