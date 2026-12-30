import { test, expect } from "./fixtures/workspace.js";

// Define a representative mobile viewport.
const mobileViewport = {
	width: 375,
	height: 812,
};

test("scrolls the focused drawer link into view with enlarged text", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({ width: 320, height: 300 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await workspace.signIn("/projects");
	await page.evaluate(() => {
		document.documentElement.style.fontSize = "200%";
	});

	const trigger = page.getByRole("button", { name: "Open menu" });
	await trigger.press("Enter");

	const drawer = page.getByRole("dialog");
	await expect(drawer).toBeVisible();
	await drawer.getByRole("link", { name: "PlanBoard dashboard" }).focus();

	for (const name of ["Dashboard", "Today", "Projects", "Tasks"]) {
		await page.keyboard.press("Tab");
		const link = drawer.getByRole("link", { name, exact: true });
		await expect(link).toBeFocused();
		await expect(link).toBeInViewport({ ratio: 0.75 });
	}

	await page.keyboard.press("Escape");
	await expect(drawer).toBeHidden();
	await expect(trigger).toBeFocused();
});

// Verify that mobile navigation focuses the destination content.
test("focuses main content after mobile navigation", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "Open menu",
		exact: true,
	});

	await trigger.focus();

	await trigger.press("Enter");

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	// Navigate to another workspace page using the keyboard.
	await drawer
		.getByRole("link", {
			name: "Tasks",
			exact: true,
		})
		.press("Enter");

	await expect(page).toHaveURL("/tasks");

	await expect(drawer).toBeHidden();

	// Focus must move to the destination landmark.
	await expect(page.getByRole("main")).toBeFocused();

	// Returning to the previous route must not reopen the drawer.
	await page.goBack();

	await expect(page).toHaveURL("/projects");

	await expect(drawer).toBeHidden();
});

// Verify focus after navigation through the mobile brand link.
test("focuses dashboard content after mobile brand navigation", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await workspace.signIn("/projects");

	await page
		.getByRole("button", {
			name: "Open menu",
			exact: true,
		})
		.click();

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	await drawer
		.getByRole("link", {
			name: "PlanBoard dashboard",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/");

	await expect(drawer).toBeHidden();

	await expect(page.getByRole("main")).toBeFocused();
});

// Verify ordinary drawer dismissal using Escape.
test("restores menu trigger focus after Escape", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "Open menu",
		exact: true,
	});

	await trigger.focus();

	await trigger.press("Enter");

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	// Dismiss without changing routes.
	await page.keyboard.press("Escape");

	await expect(drawer).toBeHidden();

	await expect(trigger).toBeFocused();

	await expect(page).toHaveURL("/projects");
});

// Verify ordinary drawer dismissal using the close button.
test("restores menu trigger focus after closing the drawer", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "Open menu",
		exact: true,
	});

	await trigger.click();

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	await drawer
		.getByRole("button", {
			name: "Close",
			exact: true,
		})
		.click();

	await expect(drawer).toBeHidden();

	await expect(trigger).toBeFocused();

	await expect(page).toHaveURL("/projects");
});

// Verify that selecting the current route restores trigger focus.
test("restores menu trigger focus when selecting the current page", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "Open menu",
		exact: true,
	});

	await trigger.click();

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	await drawer
		.getByRole("link", {
			name: "Projects",
			exact: true,
		})
		.click();

	await expect(drawer).toBeHidden();

	await expect(trigger).toBeFocused();

	await expect(page).toHaveURL("/projects");
});

// Preserve existing desktop navigation behavior.
test("focuses main content after desktop navigation", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1280,
		height: 800,
	});

	await workspace.signIn("/projects");

	const navigation = page.getByRole("navigation", {
		name: "Main navigation",
		exact: true,
	});

	const tasksLink = navigation.getByRole("link", {
		name: "Tasks",
		exact: true,
	});

	await tasksLink.focus();

	await tasksLink.press("Enter");

	await expect(page).toHaveURL("/tasks");

	await expect(page.getByRole("main")).toBeFocused();
});
