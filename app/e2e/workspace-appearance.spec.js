import { test, expect } from "./fixtures/workspace.js";

// Define representative workspace viewports.
const viewports = [
	{
		name: "desktop",
		width: 1440,
		height: 900,
		sidebarWidth: 224,
	},
	{
		name: "tablet",
		width: 768,
		height: 1024,
		sidebarWidth: 72,
	},
	{
		name: "mobile",
		width: 320,
		height: 640,
		sidebarWidth: null,
	},
];

// Cover both supported application themes.
const themes = ["light", "dark"];

// Locate the authenticated account menu.
function getAccountMenu(page, workspace) {
	return page.getByRole("button", {
		name: `${workspace.profile.name}, open account menu`,
		exact: true,
	});
}

// Verify the currently active theme.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Select an appearance option through the account menu.
async function selectTheme(page, workspace, label) {
	await getAccountMenu(page, workspace).click();

	await page
		.getByRole("menuitemradio", {
			name: label,
			exact: true,
		})
		.click();

	await expect(page.getByRole("menu")).toBeHidden();
}

// Read the actual rendered workspace surface colors.
async function readWorkspaceColors(page) {
	return {
		background: await page
			.locator("body")
			.evaluate((element) => getComputedStyle(element).backgroundColor),

		header: await page
			.getByRole("banner")
			.evaluate((element) => getComputedStyle(element).backgroundColor),

		sidebar: await page
			.locator("aside")
			.evaluate((element) => getComputedStyle(element).backgroundColor),
	};
}

// Verify responsive workspace layouts in both themes.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders the workspace in ${theme} mode on ${viewport.name}`, async ({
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

			// Open the isolated authenticated workspace.
			await workspace.signIn("/projects");

			// Verify the selected theme.
			await expectTheme(page, theme);

			// Verify the main page heading.
			await expect(
				page.getByRole("heading", {
					name: "Projects",
					level: 1,
				}),
			).toBeVisible();

			// Verify the compact workspace header.
			const header = page.getByRole("banner");

			await expect(header).toBeVisible();

			await expect(header).toHaveCSS("height", "56px");

			// Locate responsive navigation controls.
			const sidebar = page.locator("aside");

			const menuTrigger = page.getByRole("button", {
				name: "Open menu",
				exact: true,
			});

			if (viewport.sidebarWidth !== null) {
				// Verify desktop and tablet navigation.
				await expect(sidebar).toBeVisible();

				await expect(sidebar).toHaveCSS(
					"width",
					`${viewport.sidebarWidth}px`,
				);

				await expect(menuTrigger).toBeHidden();

				// Verify active route navigation.
				const navigation = sidebar.getByRole("navigation", {
					name: "Main navigation",
					exact: true,
				});

				await expect(
					navigation.getByRole("link", {
						name: "Projects",
						exact: true,
					}),
				).toHaveAttribute("aria-current", "page");
			} else {
				// Verify mobile navigation behavior.
				await expect(sidebar).toBeHidden();

				await expect(menuTrigger).toBeVisible();

				await menuTrigger.click();

				const drawer = page.getByRole("dialog");

				await expect(drawer).toBeVisible();

				// Verify that the drawer respects the viewport.
				await expect
					.poll(async () => {
						const bounds = await drawer.boundingBox();

						return Boolean(
							bounds && bounds.width <= viewport.width * 0.85 + 1,
						);
					})
					.toBe(true);

				// Verify the active route in the drawer.
				await expect(
					drawer.getByRole("link", {
						name: "Projects",
						exact: true,
					}),
				).toHaveAttribute("aria-current", "page");

				// Dismiss the drawer without navigating.
				await page.keyboard.press("Escape");

				await expect(drawer).toBeHidden();

				await expect(menuTrigger).toBeFocused();
			}

			// Verify that the account menu is available.
			const accountMenu = getAccountMenu(page, workspace);

			await expect(accountMenu).toBeVisible();

			await accountMenu.click();

			const dropdown = page.getByRole("menu");

			await expect(dropdown).toBeVisible();

			// Account menu must remain within the viewport.
			await expect
				.poll(async () => {
					const bounds = await dropdown.boundingBox();

					return Boolean(
						bounds &&
						bounds.x >= -1 &&
						bounds.x + bounds.width <= viewport.width + 1,
					);
				})
				.toBe(true);

			// Verify that the current appearance is selected.
			await expect(
				dropdown.getByRole("menuitemradio", {
					name: theme === "light" ? "Light" : "Dark",
					exact: true,
				}),
			).toHaveAttribute("aria-checked", "true");

			// Close the account menu.
			await page.keyboard.press("Escape");

			await expect(dropdown).toBeHidden();

			// Verify there is no horizontal page overflow.
			await expect
				.poll(() =>
					page.evaluate(
						() =>
							document.documentElement.scrollWidth <=
							document.documentElement.clientWidth,
					),
				)
				.toBe(true);
		});
	}
}

// Verify live theme switching and persistence.
test("updates workspace surfaces and preserves the selected theme", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/projects");

	// Start with the light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	const lightColors = await readWorkspaceColors(page);

	// Switch to dark appearance through the account menu.
	await selectTheme(page, workspace, "Dark");

	await expectTheme(page, "dark");

	// Verify actual rendered colors have changed.
	await expect
		.poll(async () => {
			const darkColors = await readWorkspaceColors(page);

			return Object.keys(lightColors).every(
				(key) => darkColors[key] !== lightColors[key],
			);
		})
		.toBe(true);

	// Verify the saved theme preference.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("dark");

	// Verify the theme during client-side navigation.
	await page
		.getByRole("navigation", {
			name: "Main navigation",
		})
		.getByRole("link", {
			name: "Tasks",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/tasks");

	await expectTheme(page, "dark");

	// Verify that refreshing preserves the appearance.
	await page.reload();

	await expectTheme(page, "dark");

	await expect(
		page.getByRole("heading", {
			name: "Tasks",
			level: 1,
		}),
	).toBeVisible();

	// Restore the light appearance through the account menu.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	// Verify the original light surface colors return.
	await expect.poll(() => readWorkspaceColors(page)).toEqual(lightColors);
});

// Verify that system appearance follows the operating system.
test("synchronizes the workspace with the system theme", async ({
	page,
	workspace,
}) => {
	await page.emulateMedia({
		colorScheme: "light",
	});

	await workspace.signIn("/projects");

	// Select the system appearance.
	await selectTheme(page, workspace, "System");

	await expectTheme(page, "light");

	// Simulate an operating system theme change.
	await page.emulateMedia({
		colorScheme: "dark",
	});

	await expectTheme(page, "dark");

	// Preserve the system preference.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("system");

	// Return the operating system to light appearance.
	await page.emulateMedia({
		colorScheme: "light",
	});

	await expectTheme(page, "light");
});
