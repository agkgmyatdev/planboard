import AxeBuilder from "@axe-core/playwright";

import { test, expect } from "./fixtures/workspace.js";

// Define representative desktop and mobile viewports.
const viewports = [
	{
		name: "desktop",
		width: 1280,
		height: 800,
	},
	{
		name: "mobile",
		width: 320,
		height: 640,
	},
];

// Cover both supported application themes.
const themes = ["light", "dark"];

// Select WCAG Level A and AA automated rules.
const wcagTags = [
	"wcag2a",
	"wcag2aa",
	"wcag21a",
	"wcag21aa",
	"wcag22a",
	"wcag22aa",
];

const projectName = "Website redesign";

const taskTitle = "Write homepage copy";

const timestamp = "2026-01-01T00:00:00.000Z";

// Define public routes and their expected headings.
const publicRoutes = [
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
	{
		path: "/unknown-planboard-route",
		heading: "Page not found",
	},
];

// Define authenticated workspace routes.
const privateRoutes = [
	{
		path: "/",
		heading: /PlanBoard Tester/,
	},
	{
		path: "/today",
		heading: "Today",
	},
	{
		path: "/projects",
		heading: "Projects",
	},
	{
		path: "/tasks",
		heading: "Tasks",
	},
	{
		path: "/settings",
		heading: "Account Settings",
	},
];

// Define supported workspace dialogs.
const dialogs = [
	{
		path: "/projects",
		trigger: "New project",
		role: "dialog",
		title: "New project",
	},
	{
		path: "/projects",
		resource: projectName,
		action: "Edit project",
		role: "dialog",
		title: "Edit project",
	},
	{
		path: "/projects",
		resource: projectName,
		action: "Delete project",
		role: "alertdialog",
		title: `Delete ${projectName}?`,
	},
	{
		path: "/tasks",
		trigger: "New task",
		role: "dialog",
		title: "New task",
	},
	{
		path: "/tasks",
		resource: taskTitle,
		action: "Edit task",
		role: "dialog",
		title: "Edit task",
	},
	{
		path: "/tasks",
		resource: taskTitle,
		action: "Delete task",
		role: "alertdialog",
		title: "Delete task?",
	},
	{
		path: "/today",
		trigger: "New task",
		role: "dialog",
		title: "New task",
		label: "New task on /today",
	},
	{
		path: "/today",
		resource: "Review keyboard navigation",
		action: "Edit task",
		role: "dialog",
		title: "Edit task",
		label: "Edit task on /today",
	},
	{
		path: "/today",
		resource: "Review keyboard navigation",
		action: "Delete task",
		role: "alertdialog",
		title: "Delete task?",
		label: "Delete task on /today",
	},
	{
		path: "/settings",
		trigger: "Delete account",
		role: "alertdialog",
		title: "Delete your account?",
	},
];

// Populate representative disposable workspace data.
function seedWorkspace(workspace) {
	const completedProjectId = workspace.projects[0].id;

	const activeProjectId = "00000000-0000-4000-8000-000000000010";

	workspace.projects.push({
		id: activeProjectId,
		name: "Accessibility review",
		description: "Disposable accessibility test project.",
		color: "#10b981",
		createdAt: timestamp,
		updatedAt: timestamp,
	});

	workspace.tasks = [
		{
			id: "00000000-0000-4000-8000-000000000011",
			projectId: completedProjectId,
			title: taskTitle,
			description: "Prepare homepage content.",
			status: "DONE",
			priority: "LOW",
			dueDate: null,
			createdAt: timestamp,
			updatedAt: timestamp,
		},
		{
			id: "00000000-0000-4000-8000-000000000012",
			projectId: activeProjectId,
			title: "Review keyboard navigation",
			description: "Verify keyboard accessibility.",
			status: "IN_PROGRESS",
			priority: "MEDIUM",
			dueDate: "2026-01-15T00:00:00.000Z",
			createdAt: timestamp,
			updatedAt: timestamp,
		},
		{
			id: "00000000-0000-4000-8000-000000000013",
			projectId: activeProjectId,
			title: "Review screen reader support",
			description: "Verify accessible announcements.",
			status: "TODO",
			priority: "HIGH",
			dueDate: "2026-01-17T00:00:00.000Z",
			createdAt: timestamp,
			updatedAt: timestamp,
		},
	];
}

// Resolve accessibility findings into readable results.
function summarizeFindings(findings) {
	return findings.map(({ id, impact, description, nodes }) => ({
		id,
		impact,
		description,
		targets: nodes.map((node) => node.target),
	}));
}

// Scan the entire visible document without disabling rules.
async function expectNoAccessibilityViolations(page) {
	const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

	// Preserve findings that require additional manual review.
	if (results.incomplete.length > 0) {
		await test.info().attach("axe-manual-review", {
			body: JSON.stringify(
				summarizeFindings(results.incomplete),
				null,
				2,
			),
			contentType: "application/json",
		});
	}

	// Fail the test when an accessibility violation is detected.
	expect(
		summarizeFindings(results.violations),
		`Accessibility violations on ${page.url()}`,
	).toEqual([]);
}

// Verify that the correct application theme is active.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Wait for the expected route content before scanning.
async function expectPageHeading(page, heading) {
	await expect(
		page.getByRole("heading", {
			name: heading,
			level: 1,
		}),
	).toBeVisible();
}

// Wait for populated workspace content instead of loading states.
async function openWorkspace(page, workspace, path) {
	// Cover all planner groups without changing fixtures for other pages.
	if (path === "/today") {
		workspace.tasks = workspace.tasks.map((task) => {
			if (task.title === taskTitle) {
				return { ...task, dueDate: "2026-01-15T00:00:00.000Z" };
			}

			if (task.title === "Review screen reader support") {
				return { ...task, dueDate: "2026-01-14T00:00:00.000Z" };
			}

			return task;
		});
	}

	await workspace.signIn(path);

	const route = privateRoutes.find((item) => item.path === path);

	await expectPageHeading(page, route.heading);

	switch (path) {
		case "/":
			await expect(
				page.getByRole("list", {
					name: "Task status distribution",
				}),
			).toBeVisible();

			await expect(
				page.getByText("Completed", {
					exact: true,
				}),
			).toBeVisible();

			await expect(
				page.getByText(projectName, {
					exact: true,
				}),
			).toBeVisible();

			await expect(
				page.getByText("Review keyboard navigation", {
					exact: true,
				}),
			).toBeVisible();

			break;

		case "/today":
			for (const name of ["Overdue", "Due Today", "Completed · Due today"]) {
				await expect(
					page.getByRole("list", { name, exact: true }),
				).toBeVisible();
			}

			await expect(
				page.getByRole("progressbar", {
					name: "Tasks due today completion",
				}),
			).toHaveAttribute("aria-valuenow", "50");

			break;

		case "/projects":
			await expect(
				page.getByText(projectName, {
					exact: true,
				}),
			).toBeVisible();

			await expect(
				page.getByText("All tasks completed", {
					exact: true,
				}),
			).toBeVisible();

			break;

		case "/tasks":
			await expect(
				page.getByRole("button", {
					name: `Actions for ${taskTitle}`,
					exact: true,
				}),
			).toBeVisible();

			await expect(
				page.getByText("All tasks completed", {
					exact: true,
				}),
			).toBeVisible();

			await expect(
				page.getByText("Due today", {
					exact: true,
				}),
			).toBeVisible();

			break;

		case "/settings":
			await expect(
				page.getByLabel("Full name", {
					exact: true,
				}),
			).toHaveValue(workspace.profile.name);

			break;
	}
}

// Open the requested dialog without modifying workspace data.
async function openDialog(page, definition) {
	if (definition.resource) {
		await page
			.getByRole("button", {
				name: `Actions for ${definition.resource}`,
				exact: true,
			})
			.click();

		await page
			.getByRole("menuitem", {
				name: definition.action,
				exact: true,
			})
			.click();
	} else {
		await page
			.getByRole("button", {
				name: definition.trigger,
				exact: true,
			})
			.click();
	}

	const dialog = page.getByRole(definition.role, {
		name: definition.title,
		exact: true,
	});

	await expect(dialog).toBeVisible();

	return dialog;
}

// Run accessibility scans across all viewport and theme combinations.
for (const viewport of viewports) {
	for (const theme of themes) {
		test.describe(`Accessibility — ${viewport.name} — ${theme}`, () => {
			test.beforeEach(async ({ page, workspace }) => {
				// Configure the responsive viewport.
				await page.setViewportSize({
					width: viewport.width,
					height: viewport.height,
				});

				// Stabilize theme and motion during automated scans.
				await page.emulateMedia({
					colorScheme: theme,
					reducedMotion: "reduce",
				});

				await page.addInitScript((value) => {
					localStorage.setItem("planboard-theme", value);
				}, theme);

				// Keep deadline labels deterministic.
				await page.clock.setFixedTime(new Date(2026, 0, 15, 12));

				seedWorkspace(workspace);
			});

			// Scan all public pages.
			for (const route of publicRoutes) {
				test(`public page ${route.path}`, async ({ page }) => {
					await page.goto(route.path);

					await expectPageHeading(page, route.heading);

					await expectTheme(page, theme);

					await expectNoAccessibilityViolations(page);
				});
			}

			// Scan public forms after validation errors.
			for (const route of publicRoutes.filter((item) => item.submit)) {
				test(`validation errors on ${route.path}`, async ({ page }) => {
					await page.goto(route.path);

					await expectPageHeading(page, route.heading);

					await expectTheme(page, theme);

					await page
						.getByRole("button", {
							name: route.submit,
							exact: true,
						})
						.click();

					// Confirm that validation feedback is rendered.
					await expect(
						page.getByLabel("Email", {
							exact: true,
						}),
					).toHaveAttribute("aria-invalid", "true");

					await expect(
						page.getByText("Email is required", {
							exact: true,
						}),
					).toBeVisible();

					await expectNoAccessibilityViolations(page);
				});
			}

			// Scan all authenticated workspace pages.
			for (const route of privateRoutes) {
				test(`private page ${route.path}`, async ({
					page,
					workspace,
				}) => {
					await openWorkspace(page, workspace, route.path);

					await expectTheme(page, theme);

					await expectNoAccessibilityViolations(page);
				});
			}

			// Scan all open workspace dialogs.
			for (const definition of dialogs) {
				test(`dialog ${definition.label ?? definition.title}`, async ({
					page,
					workspace,
				}) => {
					await openWorkspace(page, workspace, definition.path);

					await expectTheme(page, theme);

					const dialog = await openDialog(page, definition);

					await expectNoAccessibilityViolations(page);

					// Dismiss without submitting or deleting data.
					await page.keyboard.press("Escape");

					await expect(dialog).toBeHidden();
				});
			}

			// Scan the open rescheduling menu with both available actions.
			test("rescheduling menu on /today", async ({ page, workspace }) => {
				await openWorkspace(page, workspace, "/today");

				await expectTheme(page, theme);

				const trigger = page.getByRole("button", {
					name: "Actions for Review screen reader support",
					exact: true,
				});

				await trigger.click();
				const menu = page.getByRole("menu");

				for (const name of ["Move to today", "Move to tomorrow"]) {
					await expect(
						menu.getByRole("menuitem", { name, exact: true }),
					).toBeVisible();
				}

				await expectNoAccessibilityViolations(page);

				await page.keyboard.press("Escape");
				await expect(menu).toBeHidden();
				await expect(trigger).toBeFocused();
			});

			// Scan the empty planner separately from its populated state.
			test("empty planner on /today", async ({ page, workspace }) => {
				workspace.tasks = [];

				await workspace.signIn("/today");
				await expectPageHeading(page, "Today");
				await expect(
					page.getByText("Nothing scheduled for today", { exact: true }),
				).toBeVisible();
				await expectTheme(page, theme);
				await expectNoAccessibilityViolations(page);
			});

			// Scan the mobile navigation drawer.
			if (viewport.name === "mobile") {
				test("mobile navigation drawer", async ({
					page,
					workspace,
				}) => {
					await openWorkspace(page, workspace, "/projects");

					await expectTheme(page, theme);

					await page
						.getByRole("button", {
							name: "Open menu",
							exact: true,
						})
						.click();

					const drawer = page.getByRole("dialog");

					await expect(drawer).toBeVisible();

					await expect(
						drawer.getByRole("link", {
							name: "Tasks",
							exact: true,
						}),
					).toBeVisible();

					await expectNoAccessibilityViolations(page);
				});
			}
		});
	}
}
