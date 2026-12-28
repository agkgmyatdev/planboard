import { test, expect } from "./fixtures/workspace.js";

// Configure a representative mobile viewport.
const mobileViewport = {
	width: 375,
	height: 812,
};

// Verify that CSS animations and transitions are disabled.
async function expectNoMotion(locator) {
	await expect(locator).toHaveCSS("animation-name", "none");

	await expect(locator).toHaveCSS("transition-duration", "0s");
}

// Verify that motion preferences can change during a session.
test("respects reduced motion for project expansion", async ({
	page,
	workspace,
}) => {
	// Preserve normal motion initially.
	await page.emulateMedia({
		reducedMotion: "no-preference",
	});

	await workspace.signIn("/projects");

	const projectName = workspace.projects[0].name;

	const trigger = page
		.getByRole("heading", {
			name: new RegExp(projectName),
		})
		.getByRole("button");

	const chevron = trigger.locator("svg.transition-transform");

	await expect(trigger).toBeVisible();

	// Verify that normal transitions remain available.
	await expect(chevron).toHaveCSS("transition-duration", "0.2s");

	// Enable reduced motion without reloading the application.
	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	await expectNoMotion(chevron);

	// Preserve expandable project functionality.
	await trigger.click();

	await expect(trigger).toHaveAttribute("aria-expanded", "true");

	await expect(page.getByText("A disposable test project.")).toBeVisible();

	await trigger.click();

	await expect(trigger).toHaveAttribute("aria-expanded", "false");

	// Restore the original motion preference.
	await page.emulateMedia({
		reducedMotion: "no-preference",
	});

	await expect(chevron).toHaveCSS("transition-duration", "0.2s");
});

// Verify reduced motion for task groups and progress indicators.
test("disables task group and progress transitions", async ({
	page,
	workspace,
}) => {
	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	const project = workspace.projects[0];

	// Populate an isolated task group.
	workspace.tasks = [
		{
			id: "00000000-0000-4000-8000-000000000002",
			title: "Write homepage copy",
			description: "Draft the landing page.",
			status: "TODO",
			priority: "MEDIUM",
			dueDate: null,
			projectId: project.id,
			createdAt: "2026-01-01T00:00:00.000Z",
			updatedAt: "2026-01-01T00:00:00.000Z",
		},
	];

	await workspace.signIn("/tasks");

	const trigger = page
		.getByRole("heading", {
			name: new RegExp(project.name),
		})
		.getByRole("button");

	const chevron = trigger.locator("svg.transition-transform");

	const progress = page
		.getByRole("progressbar", {
			name: `${project.name} completion progress`,
		})
		.locator('[data-slot="progress-indicator"]');

	await expect(trigger).toBeVisible();

	await expectNoMotion(chevron);

	await expectNoMotion(progress);

	const task = page.getByText("Write homepage copy", {
		exact: true,
	});

	await expect(task).toBeVisible();

	// Collapse without an animated transition.
	await trigger.click();

	await expect(trigger).toHaveAttribute("aria-expanded", "false");

	await expect(task).toBeHidden();

	// Expand without losing access to the task content.
	await trigger.click();

	await expect(trigger).toHaveAttribute("aria-expanded", "true");

	await expect(task).toBeVisible();
});

// Verify reduced motion for project form dialogs.
test("opens and closes project dialogs without animation", async ({
	page,
	workspace,
}) => {
	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "New project",
		exact: true,
	});

	await trigger.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
	});

	await expect(dialog).toBeVisible();

	await expectNoMotion(dialog);

	await expectNoMotion(page.locator('[data-slot="dialog-overlay"]'));

	// Preserve access to editable form controls.
	await dialog.getByLabel("Project name").fill("Reduced motion test");

	await expect(dialog.getByLabel("Project name")).toHaveValue(
		"Reduced motion test",
	);

	// Dismiss and verify focus restoration.
	await page.keyboard.press("Escape");

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();
});

// Verify reduced motion for advanced task form options.
test("opens task form options without animation", async ({
	page,
	workspace,
}) => {
	// Respect the user's reduced-motion preference.
	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	// Populate the workspace to avoid duplicate empty-state actions.
	workspace.tasks = [
		{
			id: "00000000-0000-4000-8000-000000000002",
			title: "Write homepage copy",
			description: "Draft the landing page.",
			status: "TODO",
			priority: "MEDIUM",
			dueDate: null,
			projectId: workspace.projects[0].id,
			createdAt: "2026-01-01T00:00:00.000Z",
			updatedAt: "2026-01-01T00:00:00.000Z",
		},
	];

	// Open the authenticated tasks page.
	await workspace.signIn("/tasks");

	// Wait for the populated task list.
	await expect(
		page.getByText("Write homepage copy", {
			exact: true,
		}),
	).toBeVisible();

	// Locate the unique primary task creation action.
	const trigger = page.getByRole("button", {
		name: "New task",
		exact: true,
	});

	await expect(trigger).toHaveCount(1);

	await trigger.click();

	// Verify that the task form is displayed.
	const dialog = page.getByRole("dialog", {
		name: "New task",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	await expectNoMotion(dialog);

	// Locate the advanced options trigger.
	const moreOptions = dialog.getByRole("button", {
		name: "More options",
		exact: true,
	});

	const chevron = moreOptions.locator("svg.transition-transform");

	// Verify that the chevron transition is disabled.
	await expectNoMotion(chevron);

	// Preserve access to advanced form controls.
	await moreOptions.click();

	await expect(dialog.getByLabel("Description (optional)")).toBeVisible();

	// Dismiss the dialog without submitting data.
	await page.keyboard.press("Escape");

	await expect(dialog).toBeHidden();

	// Preserve focus restoration.
	await expect(trigger).toBeFocused();
});

// Verify reduced motion for destructive confirmation dialogs.
test("opens delete confirmation without animation", async ({
	page,
	workspace,
}) => {
	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	await workspace.signIn("/projects");

	const projectName = workspace.projects[0].name;

	const actions = page.getByRole("button", {
		name: `Actions for ${projectName}`,
		exact: true,
	});

	await actions.click();

	await page
		.getByRole("menuitem", {
			name: "Delete project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("alertdialog", {
		name: `Delete ${projectName}?`,
	});

	await expect(dialog).toBeVisible();

	await expectNoMotion(dialog);

	await expectNoMotion(page.locator('[data-slot="alert-dialog-overlay"]'));

	const cancel = dialog.getByRole("button", {
		name: "Cancel",
		exact: true,
	});

	// Preserve safe initial focus.
	await expect(cancel).toBeFocused();

	await cancel.click();

	await expect(dialog).toBeHidden();

	await expect(actions).toBeFocused();

	// Verify that cancellation does not delete project data.
	expect(
		workspace.projectRequests.some(
			(request) => request.method === "DELETE",
		),
	).toBe(false);
});

// Verify mobile navigation and focus without drawer animations.
test("preserves mobile navigation focus with reduced motion", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize(mobileViewport);

	await page.emulateMedia({
		reducedMotion: "reduce",
	});

	await workspace.signIn("/projects");

	const trigger = page.getByRole("button", {
		name: "Open menu",
		exact: true,
	});

	await trigger.click();

	const drawer = page.getByRole("dialog");

	await expect(drawer).toBeVisible();

	await expectNoMotion(drawer);

	await expectNoMotion(page.locator('[data-slot="sheet-overlay"]'));

	// Verify ordinary dismissal.
	await page.keyboard.press("Escape");

	await expect(drawer).toBeHidden();

	await expect(trigger).toBeFocused();

	// Reopen and navigate to a new page.
	await trigger.click();

	await drawer
		.getByRole("link", {
			name: "Tasks",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/tasks");

	await expect(drawer).toBeHidden();

	// Preserve destination focus without closing animations.
	await expect(page.getByRole("main")).toBeFocused();
});
