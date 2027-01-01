import { test, expect } from "./fixtures/workspace.js";

// Use a predictable timezone for calendar calculations.
test.use({
	timezoneId: "UTC",
});

// Define representative workspace viewports.
const viewports = [
	{
		name: "desktop",
		width: 1440,
		height: 900,
		columns: 3,
	},
	{
		name: "tablet",
		width: 768,
		height: 1024,
		columns: 3,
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

// Define a predictable calendar date.
const TODAY = "2026-12-30";

const YESTERDAY = "2026-12-29";

const TOMORROW = "2026-12-31";

// Generate isolated task data.
function createTask(id, title, projectId, dueDate, status = "TODO") {
	return {
		id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,

		title,
		projectId,
		dueDate,
		status,

		description: null,

		priority: "MEDIUM",

		createdAt: "2026-01-01T00:00:00.000Z",

		updatedAt: "2026-01-01T00:00:00.000Z",
	};
}

// Initialize isolated planner resources.
test.beforeEach(async ({ page, workspace }) => {
	// Freeze the current date without freezing timers.
	await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00.000Z`));

	// Retrieve the existing isolated project.
	const projectId = workspace.projects[0].id;

	// Populate each daily planner task group.
	workspace.tasks = [
		createTask(10, "Overdue task", projectId, YESTERDAY),

		createTask(11, "Today task", projectId, TODAY, "IN_PROGRESS"),

		createTask(12, "Completed task", projectId, TODAY, "DONE"),

		createTask(13, "Upcoming task", projectId, TOMORROW),

		createTask(14, "Undated task", null, null),
	];
});

// Verify that the expected application theme is active.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Resolve a theme token using the browser's computed styles.
async function resolveThemeColor(page, token, property = "background-color") {
	return page.evaluate(
		({ token, property }) => {
			// Create a temporary element to resolve the color.
			const probe = document.createElement("div");

			probe.style.setProperty(property, `var(${token})`);

			document.body.appendChild(probe);

			const color = getComputedStyle(probe).getPropertyValue(property);

			probe.remove();

			return color;
		},
		{ token, property },
	);
}

// Locate all card-like surfaces on the Today page.
function getPlannerSurfaces(page) {
	return page
		.getByRole("main")
		.locator(
			[
				'[data-slot="card"]',

				'[data-slot="planner-task-section"]',

				`section[aria-label="Today's progress"]`,
			].join(", "),
		);
}

// Verify that all planner surfaces use the active card token.
async function expectPlannerSurfaces(page) {
	const surfaces = getPlannerSurfaces(page);

	// Three overview cards, three sections and one progress panel.
	await expect(surfaces).toHaveCount(7);

	const expectedColor = await resolveThemeColor(page, "--card");

	// Compare every rendered surface to the active theme token.
	for (const surface of await surfaces.all()) {
		await expect(surface).toHaveCSS("background-color", expectedColor);
	}
}

// Read the actual rendered planner surface colors.
async function readPlannerColors(page) {
	return getPlannerSurfaces(page).evaluateAll((elements) =>
		elements.map((element) => getComputedStyle(element).backgroundColor),
	);
}

// Verify that the page does not overflow horizontally.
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

// Select the application theme through the account menu.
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

// Verify each combination of viewport and theme.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders today planner in ${theme} mode on ${viewport.name}`, async ({
			page,
			workspace,
		}) => {
			// Configure the target viewport.
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			// Initialize the selected theme.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Open the authenticated daily planner.
			await workspace.signIn("/today");

			await expectTheme(page, theme);

			const main = page.getByRole("main");

			// Verify the responsive planner heading.
			await expect(
				main.getByRole("heading", {
					name: "Today",
					exact: true,
					level: 1,
				}),
			).toBeVisible();

			// Locate the specific daily planner header.
			const plannerHeader = main.locator("header").filter({
				has: page.getByRole("heading", {
					name: "Today",
					exact: true,
					level: 1,
				}),
			});

			await expect(plannerHeader).toBeVisible();

			// Scope the current date to the planner header.
			const plannerDate = plannerHeader.locator("time");

			await expect(plannerDate).toBeVisible();

			await expect(plannerDate).toHaveAttribute("datetime", TODAY);

			// Verify the primary task creation action.
			const createButton = main.getByRole("button", {
				name: "New task",
				exact: true,
			});

			await expect(createButton).toBeVisible();

			await expect(createButton).toHaveAttribute(
				"aria-haspopup",
				"dialog",
			);

			// Locate the daily planner overview.
			const overview = main.getByRole("group", {
				name: "Daily planner overview",
				exact: true,
			});

			const cards = overview.locator('[data-slot="card"]');

			await expect(cards).toHaveCount(3);

			// Define expected values and semantic colors.
			const statistics = [
				{
					label: "Overdue",
					value: "1",
					color: "--task-overdue",
				},
				{
					label: "Due today",
					value: "1",
					color: "--task-in-progress",
				},
				{
					label: "Completed · Due today",
					value: "1",
					color: "--task-done",
				},
			];

			// Verify every statistic and its rendered color.
			for (const statistic of statistics) {
				const card = cards.filter({
					has: page.getByText(statistic.label, {
						exact: true,
					}),
				});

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
			}

			// Verify responsive overview grid columns.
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

			// Verify daily completion progress.
			const progress = main.getByRole("progressbar", {
				name: "Tasks due today completion",
				exact: true,
			});

			await expect(progress).toBeVisible();

			await expect(progress).toHaveAttribute("aria-valuenow", "50");

			await expect(progress).toHaveAttribute(
				"aria-valuetext",
				"1 of 2 tasks completed",
			);

			// Verify the green progress indicator.
			const progressColor = await resolveThemeColor(page, "--task-done");

			await expect(
				progress.locator('[data-slot="progress-indicator"]'),
			).toHaveCSS("background-color", progressColor);

			// Define the expected daily task groups and deadlines.
			const sections = [
				{
					name: "Overdue",
					taskTitle: "Overdue task",
					deadline: YESTERDAY,
				},
				{
					name: "Due Today",
					taskTitle: "Today task",
					deadline: TODAY,
				},
				{
					name: "Completed · Due today",
					taskTitle: "Completed task",
					deadline: TODAY,
				},
			];

			// Verify task grouping and semantic deadlines.
			for (const section of sections) {
				const list = main.getByRole("list", {
					name: section.name,
					exact: true,
				});

				await expect(list).toBeVisible();

				// Locate the matching task row.
				const task = list.getByRole("listitem").filter({
					has: page.getByText(section.taskTitle, {
						exact: true,
					}),
				});

				await expect(task).toHaveCount(1);

				await expect(task).toBeVisible();

				// Verify the expected task title.
				await expect(
					task.getByText(section.taskTitle, {
						exact: true,
					}),
				).toBeVisible();

				// Preserve associated project information.
				await expect(
					task.getByText("Website redesign", {
						exact: true,
					}),
				).toBeVisible();

				// Verify the stored calendar deadline.
				const taskDate = task.locator("time");

				await expect(taskDate).toHaveCount(1);

				await expect(taskDate).toBeVisible();

				await expect(taskDate).toHaveAttribute(
					"datetime",
					section.deadline,
				);
			}

			// Verify the completed task checkbox.
			await expect(
				main.getByRole("checkbox", {
					name: "Complete Completed task",
					exact: true,
				}),
			).toBeChecked();

			// Verify the completed section starts expanded.
			await expect(
				main.getByRole("button", {
					name: "Toggle completed tasks",
					exact: true,
				}),
			).toHaveAttribute("aria-expanded", "true");

			// Exclude future tasks.
			await expect(
				main.getByText("Upcoming task", {
					exact: true,
				}),
			).toHaveCount(0);

			// Exclude undated tasks.
			await expect(
				main.getByText("Undated task", {
					exact: true,
				}),
			).toHaveCount(0);

			// Verify all rendered planner card surfaces.
			await expectPlannerSurfaces(page);

			// Verify the page fits the viewport.
			await expectNoHorizontalOverflow(page);

			// Open the overdue task action menu.
			const actions = main.getByRole("button", {
				name: "Actions for Overdue task",
				exact: true,
			});

			await actions.click();

			const menu = page.getByRole("menu");

			await expect(menu).toBeVisible();

			// Verify available rescheduling actions.
			for (const action of ["Move to today", "Move to tomorrow"]) {
				await expect(
					menu.getByRole("menuitem", {
						name: action,
						exact: true,
					}),
				).toBeVisible();
			}

			// Verify the dropdown uses the active theme.
			const menuColor = await resolveThemeColor(page, "--popover");

			await expect(menu).toHaveCSS("background-color", menuColor);

			// Verify the menu fits within the viewport.
			await expect
				.poll(async () => {
					const bounds = await menu.boundingBox();

					return Boolean(
						bounds &&
						bounds.x >= -1 &&
						bounds.y >= -1 &&
						bounds.x + bounds.width <= viewport.width + 1 &&
						bounds.y + bounds.height <= viewport.height + 1,
					);
				})
				.toBe(true);

			// Dismiss the menu without updating any task.
			await page.keyboard.press("Escape");

			await expect(menu).toBeHidden();

			await expect(actions).toBeFocused();

			// Verify no mutation request was submitted.
			expect(
				workspace.taskRequests.filter(({ method }) => method !== "GET"),
			).toEqual([]);

			// Verify the viewport remains free of overflow.
			await expectNoHorizontalOverflow(page);
		});
	}
}

// Verify live appearance switching and theme persistence.
test("updates today planner surfaces when switching themes", async ({
	page,
	workspace,
}) => {
	// Configure the desktop viewport.
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/today");

	// Initialize the light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectPlannerSurfaces(page);

	// Capture the original light surface colors.
	const lightColors = await readPlannerColors(page);

	// Switch the application to dark appearance.
	await selectTheme(page, workspace, "Dark");

	await expectTheme(page, "dark");

	await expectPlannerSurfaces(page);

	// Verify every planner card changes appearance.
	await expect
		.poll(async () => {
			const darkColors = await readPlannerColors(page);

			return (
				darkColors.length === lightColors.length &&
				darkColors.every((color, index) => color !== lightColors[index])
			);
		})
		.toBe(true);

	// Verify the saved appearance preference.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("dark");

	// Verify theme persistence after refreshing.
	await page.reload();

	await expectTheme(page, "dark");

	await expectPlannerSurfaces(page);

	// Restore the original light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectPlannerSurfaces(page);

	// Verify the original surface colors return.
	await expect.poll(() => readPlannerColors(page)).toEqual(lightColors);

	// Verify layout integrity after theme switching.
	await expectNoHorizontalOverflow(page);
});
