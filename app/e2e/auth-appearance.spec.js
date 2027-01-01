import { test, expect } from "./fixtures/test.js";

// Define authentication routes and their primary actions.
const routes = [
	{
		path: "/login",
		heading: "Welcome back",
		submit: "Log in",
	},
	{
		path: "/register",
		heading: "Create your account",
		submit: "Create account",
	},
	{
		path: "/forgot-password",
		heading: "Reset your password",
		submit: "Send reset link",
	},
];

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

// Cover both supported application themes.
const themes = ["light", "dark"];

for (const theme of themes) {
	for (const viewport of viewports) {
		for (const route of routes) {
			test(`${route.path} renders in ${theme} mode on ${viewport.name}`, async ({
				page,
			}) => {
				// Configure the viewport.
				await page.setViewportSize({
					width: viewport.width,
					height: viewport.height,
				});

				// Apply a deterministic theme.
				await page.addInitScript((value) => {
					localStorage.setItem("planboard-theme", value);
				}, theme);

				// Open the authentication page.
				await page.goto(route.path);

				// Verify the active theme.
				await expect(page.locator("html")).toHaveClass(
					new RegExp(`\\b${theme}\\b`),
				);

				// Verify the page heading.
				await expect(
					page.getByRole("heading", {
						name: route.heading,
						level: 1,
					}),
				).toBeVisible();

				// Verify the email field.
				await expect(
					page.getByLabel("Email", {
						exact: true,
					}),
				).toBeVisible();

				// Verify the primary action.
				const primaryAction = page.getByRole("button", {
					name: route.submit,
					exact: true,
				});

				await expect(primaryAction).toBeVisible();

				// Verify the correct existing brand icon.
				const logoSource =
					theme === "light"
						? "/brand/app-icon.png"
						: "/brand/logo-light.png";

				const logo = page.locator(`main img[src="${logoSource}"]`);

				await expect(logo).toBeVisible();

				// Verify the brand image loaded successfully.
				await expect
					.poll(() =>
						logo.evaluate(
							(image) => image.complete && image.naturalWidth > 0,
						),
					)
					.toBe(true);

				// Verify theme-aware background colors.
				await expect
					.poll(() =>
						page.evaluate(() => {
							const main = document.querySelector("main");

							if (!main) {
								return false;
							}

							const mainBackground =
								getComputedStyle(main).backgroundColor;

							const bodyBackground = getComputedStyle(
								document.body,
							).backgroundColor;

							return mainBackground === bodyBackground;
						}),
					)
					.toBe(true);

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

				// Ensure the primary action remains reachable.
				await primaryAction.scrollIntoViewIfNeeded();

				await expect(primaryAction).toBeInViewport({
					ratio: 1,
				});
			});
		}
	}
}
