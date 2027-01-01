import { test, expect } from "./fixtures/workspace.js";

// Use a predictable timezone for deadline calculations.
test.use({
	timezoneId: "UTC",
});

// Define representative workspace viewports.
const viewports = [
	{
		name: "desktop",
		width: 1440,
		height: 900,
		columns: 4,
	},
	{
		name: "tablet",
		width: 768,
		height: 1024,
		columns: 2,
	},
	{
		name: "mobile",
		width: 320,
		height: 640,
		columns: 1,
	},
];

// Cover both supported appearance modes.
const themes = ["light", "dark"];

// Define deterministic calendar dates.
const TODAY = "2026-12-30";
const YESTERDAY = "2026-12-29";

const projectName = "Website redesign";

// Generate isolated task data.
function createTask(id, title, projectId, status, priority, dueDate) {
	return {
		id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
		title,
		projectId,
		status,
		priority,
		dueDate,
		description: null,
		createdAt: "2026-01-01T00:00:00.000Z",
		updatedAt: "2026-01-01T00:00:00.000Z",
	};
}

// Initialize isolated task resources.
test.beforeEach(async ({ page, workspace }) => {
	// Freeze the current date without freezing timers.
	await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00.000Z`));

	const projectId = workspace.projects[0].id;

	// Populate assigned and unassigned task groups.
	workspace.tasks = [
		createTask(
			10,
			"Design landing page",
			projectId,
			"TODO",
			"HIGH",
			YESTERDAY,
		),
		createTask(
			11,
			"Integrate REST API",
			projectId,
			"IN_PROGRESS",
			"MEDIUM",
			TODAY,
		),
		createTask(
			12,
			"Configure authentication",
			projectId,
			"DONE",
			"LOW",
			TODAY,
		),
		createTask(13, "Organize notes", null, "TODO", "LOW", null),
	];
});

// Verify the active application theme.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Resolve an opaque or translucent CSS theme token.
async function resolveThemeColor(
	page,
	token,
	property = "background-color",
	opacity = 100,
) {
	return page.evaluate(
		({ token, property, opacity }) => {
			// Create a temporary color probe.
			const probe = document.createElement("div");

			// Match Tailwind's opacity color mixing.
			const value =
				opacity === 100
					? `var(${token})`
					: `color-mix(in oklab, var(${token}) ${opacity}%, transparent)`;

			probe.style.setProperty(property, value);

			document.body.appendChild(probe);

			const color = getComputedStyle(probe).getPropertyValue(property);

			probe.remove();

			return color;
		},
		{ token, property, opacity },
	);
}

// Locate the task overview.
function getOverview(page) {
	return page.getByRole("region", {
		name: "Task overview",
		exact: true,
	});
}

// Locate a statistic card by its label.
function getStatCard(page, overview, label) {
	return overview.locator('[data-slot="card"]').filter({
		has: page.getByText(label, {
			exact: true,
		}),
	});
}

// Locate a task row by its exact title.
function getTaskRow(page, title) {
	return page.getByRole("listitem").filter({
		has: page.getByText(title, {
			exact: true,
		}),
	});
}

// Verify that the page has no horizontal overflow.
async function expectNoHorizontalOverflow(page) {
	await expect
		.poll(() =>
			page.evaluate(() => {
				const root = document.documentElement;

				const main = document.getElementById("main-content");

				return (
					root.scrollWidth <= root.clientWidth + 1 &&
					Boolean(main && main.scrollWidth <= main.clientWidth + 1)
				);
			}),
		)
		.toBe(true);
}

// Verify an element stays within the viewport.
async function expectWithinViewport(page, element) {
	await expect(element).toBeVisible();

	await expect
		.poll(async () => {
			const bounds = await element.boundingBox();

			const viewport = page.viewportSize();

			return Boolean(
				bounds &&
				viewport &&
				bounds.x >= -1 &&
				bounds.y >= -1 &&
				bounds.x + bounds.width <= viewport.width + 1 &&
				bounds.y + bounds.height <= viewport.height + 1,
			);
		})
		.toBe(true);
}

// Locate all task statistic and project group cards.
function getTaskCards(page) {
	return page.getByRole("main").locator('[data-slot="card"]');
}

// Verify that all task cards use the active theme.
async function expectTaskSurfaces(page) {
	const cards = getTaskCards(page);

	// Four overview cards and two task groups.
	await expect(cards).toHaveCount(6);

	const expectedColor = await resolveThemeColor(page, "--card");

	for (const card of await cards.all()) {
		await expect(card).toHaveCSS("background-color", expectedColor);
	}
}

// Read the rendered task card colors.
async function readTaskColors(page) {
	return getTaskCards(page).evaluateAll((elements) =>
		elements.map((element) => getComputedStyle(element).backgroundColor),
	);
}

// Verify a dialog uses the active theme.
async function expectDialogAppearance(page, dialog) {
	await expectWithinViewport(page, dialog);

	const expectedColor = await resolveThemeColor(page, "--popover");

	await expect(dialog).toHaveCSS("background-color", expectedColor);

	// Prevent horizontal overflow inside the dialog.
	await expect
		.poll(() =>
			dialog.evaluate(
				(element) => element.scrollWidth <= element.clientWidth + 1,
			),
		)
		.toBe(true);
}

// Verify a semantic task metadata badge.
async function expectBadge(page, task, label, colorToken) {
	const badge = task.getByText(label, {
		exact: true,
	});

	await expect(badge).toBeVisible();

	const expectedColor = await resolveThemeColor(page, colorToken, "color");

	await expect(badge).toHaveCSS("color", expectedColor);
}

// Verify task overview values and semantic colors.
async function expectTaskStatistics(page, theme) {
	const overview = getOverview(page);

	await expect(overview).toBeVisible();

	await expect(overview.locator('[data-slot="card"]')).toHaveCount(4);

	const fuchsiaToken =
		theme === "light" ? "--color-fuchsia-700" : "--color-fuchsia-400";

	const statistics = [
		{
			label: "Total tasks",
			value: "4",
			color: fuchsiaToken,
		},
		{
			label: "Todo",
			value: "2",
			color: "--task-todo",
		},
		{
			label: "In progress",
			value: "1",
			color: "--task-in-progress",
		},
		{
			label: "Completed",
			value: "1",
			color: "--task-done",
		},
	];

	for (const statistic of statistics) {
		const card = getStatCard(page, overview, statistic.label);

		await expect(card).toHaveCount(1);

		await expect(card).toBeVisible();

		const value = card.getByText(statistic.value, {
			exact: true,
		});

		await expect(value).toBeVisible();

		const expectedColor = await resolveThemeColor(
			page,
			statistic.color,
			"color",
		);

		await expect(value).toHaveCSS("color", expectedColor);

		// Verify the statistic icon uses the same color.
		await expect(card.locator('[data-slot="card-header"] svg')).toHaveCSS(
			"color",
			expectedColor,
		);
	}
}

// Open a task action from its dropdown menu.
async function openTaskAction(page, taskTitle, action) {
	const trigger = page.getByRole("button", {
		name: `Actions for ${taskTitle}`,
		exact: true,
	});

	await trigger.click();

	const menu = page.getByRole("menu");

	await expectWithinViewport(page, menu);

	// Match the translucent dropdown menu surface.
	const expectedColor = await resolveThemeColor(
		page,
		"--popover",
		"background-color",
		70,
	);

	await expect(menu).toHaveCSS("background-color", expectedColor);

	await menu
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();

	return trigger;
}

// Select a theme through the account menu.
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

// Verify every viewport and theme combination.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders tasks in ${theme} mode on ${viewport.name}`, async ({
			page,
			workspace,
		}) => {
			// Configure the viewport.
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			// Initialize the requested appearance mode.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Open the authenticated tasks page.
			await workspace.signIn("/tasks");

			await expectTheme(page, theme);

			const main = page.getByRole("main");

			// Verify the primary page heading.
			await expect(
				main.getByRole("heading", {
					name: "Tasks",
					exact: true,
					level: 1,
				}),
			).toBeVisible();

			// Verify the primary creation action.
			const createButton = main.getByRole("button", {
				name: "New task",
				exact: true,
			});

			await expect(createButton).toBeVisible();

			await expect(createButton).toHaveAttribute(
				"aria-haspopup",
				"dialog",
			);

			// Verify overview values and colors.
			await expectTaskStatistics(page, theme);

			const overview = getOverview(page);

			// Verify responsive statistic columns.
			await expect
				.poll(() =>
					overview.evaluate(
						(element) =>
							getComputedStyle(element)
								.gridTemplateColumns.trim()
								.split(/\s+/).length,
					),
				)
				.toBe(viewport.columns);

			// Verify assigned and unassigned groups.
			const groups = main.getByRole("region", {
				name: "Task groups",
				exact: true,
			});

			const projectGroup = groups.getByRole("list", {
				name: `${projectName} tasks`,
				exact: true,
			});

			await expect(projectGroup).toBeVisible();

			await expect(projectGroup.getByRole("listitem")).toHaveCount(3);

			const unassignedGroup = groups.getByRole("list", {
				name: "No project tasks",
				exact: true,
			});

			await expect(unassignedGroup).toBeVisible();

			await expect(unassignedGroup.getByRole("listitem")).toHaveCount(1);

			// Verify full project completion progress.
			const progress = groups.getByRole("progressbar", {
				name: `${projectName} completion progress`,
				exact: true,
			});

			await expect(progress).toBeVisible();

			await expect(progress).toHaveAttribute("aria-valuenow", "33");

			await expect(progress).toHaveAttribute(
				"aria-valuetext",
				"1 of 3 tasks completed",
			);

			const progressColor = await resolveThemeColor(page, "--task-done");

			await expect(
				progress.locator('[data-slot="progress-indicator"]'),
			).toHaveCSS("background-color", progressColor);

			// Verify the overdue task presentation.
			const overdueTask = getTaskRow(page, "Design landing page");

			await expect(overdueTask).toBeVisible();

			await expectBadge(page, overdueTask, "Todo", "--task-todo");

			await expectBadge(page, overdueTask, "High", "--task-overdue");

			await expectBadge(
				page,
				overdueTask,
				"1 day overdue",
				"--task-overdue",
			);

			await expect(overdueTask.locator("time")).toHaveAttribute(
				"datetime",
				YESTERDAY,
			);

			// Verify today's in-progress task.
			const todayTask = getTaskRow(page, "Integrate REST API");

			await expect(todayTask).toBeVisible();

			await expectBadge(
				page,
				todayTask,
				"In Progress",
				"--task-in-progress",
			);

			await expectBadge(page, todayTask, "Medium", "--task-in-progress");

			await expectBadge(
				page,
				todayTask,
				"Due today",
				"--task-in-progress",
			);

			await expect(todayTask.locator("time")).toHaveAttribute(
				"datetime",
				TODAY,
			);

			// Verify completed task presentation.
			const completedTask = getTaskRow(page, "Configure authentication");

			await expect(completedTask).toBeVisible();

			await expectBadge(page, completedTask, "Done", "--task-done");

			await expectBadge(page, completedTask, "Low", "--priority-low");

			await expect(completedTask.getByRole("checkbox")).toBeChecked();

			// Completed tasks must not display deadline warnings.
			await expect(
				completedTask.getByText("Due today", {
					exact: true,
				}),
			).toHaveCount(0);

			await expect(completedTask.locator("time")).toHaveAttribute(
				"datetime",
				TODAY,
			);

			// Verify the undated task presentation.
			const undatedTask = getTaskRow(page, "Organize notes");

			await expect(
				undatedTask.getByText("No due date", {
					exact: true,
				}),
			).toBeVisible();

			await expect(undatedTask.locator("time")).toHaveCount(0);

			// Verify all primary task surfaces.
			await expectTaskSurfaces(page);

			await expectNoHorizontalOverflow(page);

			// Verify the task filter toolbar.
			const search = main.getByRole("searchbox", {
				name: "Search tasks",
				exact: true,
			});

			await expect(search).toBeVisible();

			// Match the actual light and dark input backgrounds.
			const backgroundColor =
				theme === "dark"
					? await resolveThemeColor(
							page,
							"--input",
							"background-color",
							30,
						)
					: await resolveThemeColor(page, "--background");

			await expect(search).toHaveCSS("background-color", backgroundColor);

			const filterToggle = main.getByRole("button", {
				name: "Filters",
				exact: true,
			});

			await expect(filterToggle).toHaveAttribute(
				"aria-expanded",
				"false",
			);

			// Expand the advanced task filters.
			await filterToggle.click();

			await expect(filterToggle).toHaveAttribute("aria-expanded", "true");

			for (const label of [
				"Status",
				"Priority",
				"Project",
				"Due date",
				"Sort by",
			]) {
				await expect(
					main.getByRole("combobox", {
						name: label,
						exact: true,
					}),
				).toBeVisible();
			}

			await expectNoHorizontalOverflow(page);

			// Restore the compact filter toolbar.
			await filterToggle.click();

			await expect(filterToggle).toHaveAttribute(
				"aria-expanded",
				"false",
			);

			// Verify the expandable project group.
			const groupToggle = groups
				.getByRole("heading", {
					name: /Website redesign/,
				})
				.getByRole("button");

			await expect(groupToggle).toHaveAttribute("aria-expanded", "true");

			await groupToggle.click();

			await expect(projectGroup).toBeHidden();

			// Progress remains visible when collapsed.
			await expect(progress).toBeVisible();

			await groupToggle.click();

			await expect(projectGroup).toBeVisible();

			// Verify the compact task creation dialog.
			await createButton.click();

			const createDialog = page.getByRole("dialog", {
				name: "New task",
				exact: true,
			});

			await expectDialogAppearance(page, createDialog);

			await expect(
				createDialog.getByLabel("Task title", {
					exact: true,
				}),
			).toBeVisible();

			// Verify the advanced task fields.
			await createDialog
				.getByRole("button", {
					name: "More options",
					exact: true,
				})
				.click();

			await expect(
				createDialog.getByLabel("Description (optional)", {
					exact: true,
				}),
			).toBeVisible();

			await expectDialogAppearance(page, createDialog);

			// Cancel creation without submitting data.
			await createDialog
				.getByRole("button", {
					name: "Cancel",
					exact: true,
				})
				.click();

			await expect(createDialog).toBeHidden();

			await expect(createButton).toBeFocused();

			// Verify the compact task edit dialog.
			const editTrigger = await openTaskAction(
				page,
				"Design landing page",
				"Edit task",
			);

			const editDialog = page.getByRole("dialog", {
				name: "Edit task",
				exact: true,
			});

			await expectDialogAppearance(page, editDialog);

			await expect(
				editDialog.getByLabel("Task title", {
					exact: true,
				}),
			).toHaveValue("Design landing page");

			// Cancel editing and restore focus.
			await editDialog
				.getByRole("button", {
					name: "Cancel",
					exact: true,
				})
				.click();

			await expect(editDialog).toBeHidden();

			await expect(editTrigger).toBeFocused();

			// Verify the compact task deletion dialog.
			const deleteTrigger = await openTaskAction(
				page,
				"Design landing page",
				"Delete task",
			);

			const deleteDialog = page.getByRole("alertdialog", {
				name: "Delete task?",
				exact: true,
			});

			await expectDialogAppearance(page, deleteDialog);

			await expect(
				deleteDialog.getByText("Design landing page", {
					exact: true,
				}),
			).toBeVisible();

			const cancelDelete = deleteDialog.getByRole("button", {
				name: "Cancel",
				exact: true,
			});

			// Preserve safe initial focus.
			await expect(cancelDelete).toBeFocused();

			await cancelDelete.click();

			await expect(deleteDialog).toBeHidden();

			await expect(deleteTrigger).toBeFocused();

			// Verify no mutation request was submitted.
			expect(
				workspace.taskRequests.filter(({ method }) => method !== "GET"),
			).toEqual([]);

			// Verify final layout integrity.
			await expectNoHorizontalOverflow(page);
		});
	}
}

// Verify live appearance switching and dashboard color consistency.
test("updates task surfaces and preserves consistent total task colors", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/tasks");

	// Initialize the light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectTaskSurfaces(page);

	await expectTaskStatistics(page, "light");

	// Capture the original task card colors.
	const lightColors = await readTaskColors(page);

	// Capture the light Total tasks color.
	const lightTotalColor = await resolveThemeColor(
		page,
		"--color-fuchsia-700",
		"color",
	);

	// Switch the application to dark appearance.
	await selectTheme(page, workspace, "Dark");

	await expectTheme(page, "dark");

	await expectTaskSurfaces(page);

	await expectTaskStatistics(page, "dark");

	// Verify that every card updates its appearance.
	await expect
		.poll(async () => {
			const darkColors = await readTaskColors(page);

			return (
				darkColors.length === lightColors.length &&
				darkColors.every((color, index) => color !== lightColors[index])
			);
		})
		.toBe(true);

	// Capture the dark Total tasks color.
	const darkTotalColor = await resolveThemeColor(
		page,
		"--color-fuchsia-400",
		"color",
	);

	expect(darkTotalColor).not.toBe(lightTotalColor);

	// Verify the saved theme preference.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("dark");

	// Verify persistence after a page refresh.
	await page.reload();

	await expectTheme(page, "dark");

	await expectTaskSurfaces(page);

	await expectTaskStatistics(page, "dark");

	// Navigate to the authenticated dashboard.
	await page.goto("/");

	await expectTheme(page, "dark");

	const dashboardOverview = page.getByRole("region", {
		name: "Workspace overview",
		exact: true,
	});

	const dashboardTotal = getStatCard(page, dashboardOverview, "Total tasks");

	const dashboardValue = dashboardTotal.getByText("4", {
		exact: true,
	});

	// Both pages must use the same dark Fuchsia color.
	await expect(dashboardValue).toHaveCSS("color", darkTotalColor);

	// Restore light appearance through the dashboard.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	// Both pages must use the same light Fuchsia color.
	await expect(dashboardValue).toHaveCSS("color", lightTotalColor);

	// Return to the tasks page.
	await page.goto("/tasks");

	await expectTheme(page, "light");

	await expectTaskSurfaces(page);

	await expectTaskStatistics(page, "light");

	// Verify that the original card colors return.
	await expect.poll(() => readTaskColors(page)).toEqual(lightColors);

	// Verify no horizontal overflow after theme switching.
	await expectNoHorizontalOverflow(page);

	// Verify that theme changes did not modify task data.
	expect(
		workspace.taskRequests.filter(({ method }) => method !== "GET"),
	).toEqual([]);
});
