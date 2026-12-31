import { test, expect } from "./fixtures/workspace.js";

// Use a predictable timezone for deadline calculations.
test.use({
	timezoneId: "UTC",
});

// Define representative dashboard viewports.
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

// Cover both supported application themes.
const themes = ["light", "dark"];

// Define a predictable calendar date.
const TODAY = "2026-12-30";
const YESTERDAY = "2026-12-29";
const TOMORROW = "2026-12-31";

// Generate isolated dashboard task data.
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

// Initialize predictable dashboard resources.
test.beforeEach(async ({ page, workspace }) => {
	// Freeze the current date without freezing timers.
	await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00.000Z`));

	// Retrieve the existing isolated project.
	const projectId = workspace.projects[0].id;

	// Populate every dashboard deadline and status group.
	workspace.tasks = [
		createTask(10, "Overdue task", projectId, YESTERDAY),
		createTask(11, "Today task", projectId, TODAY, "IN_PROGRESS"),
		createTask(12, "Upcoming task", projectId, TOMORROW),
		createTask(13, "Completed task", projectId, TODAY, "DONE"),
	];
});

// Verify that the expected theme is active.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Locate the main dashboard cards.
function getDashboardCards(page) {
	return page.getByRole("main").locator('[data-slot="card"]');
}

// Verify that every dashboard card uses the active theme.
async function expectCardSurfaces(page) {
	const cards = getDashboardCards(page);

	await expect(cards).toHaveCount(7);

	await expect
		.poll(async () => {
			return cards.evaluateAll((elements) => {
				// Resolve the active theme color through the browser.
				const probe = document.createElement("div");

				probe.style.backgroundColor = "var(--card)";

				document.body.appendChild(probe);

				const expectedColor = getComputedStyle(probe).backgroundColor;

				probe.remove();

				// Compare every rendered card with the theme token.
				return elements.every(
					(element) =>
						getComputedStyle(element).backgroundColor ===
						expectedColor,
				);
			});
		})
		.toBe(true);
}

// Verify that dashboard content fits the viewport.
async function expectNoHorizontalOverflow(page) {
	await expect
		.poll(() =>
			page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
		)
		.toBe(true);
}

// Verify all combinations of screen size and theme.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders dashboard in ${theme} mode on ${viewport.name}`, async ({
			page,
			workspace,
		}) => {
			// Configure the target viewport.
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			// Initialize the selected application theme.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Sign in with the isolated test identity.
			await workspace.signIn("/");

			await expectTheme(page, theme);

			// Locate the main dashboard.
			const main = page.getByRole("main");

			// Verify the personalized welcome heading.
			await expect(
				main.getByRole("heading", {
					name: "Good afternoon, PlanBoard Tester",
					level: 1,
				}),
			).toBeVisible();

			// Verify the current calendar date.
			await expect(main.locator("time")).toHaveAttribute(
				"datetime",
				TODAY,
			);

			// Verify both quick creation actions.
			await expect(
				main.getByRole("button", {
					name: "New project",
					exact: true,
				}),
			).toBeVisible();

			await expect(
				main.getByRole("button", {
					name: "New task",
					exact: true,
				}),
			).toBeVisible();

			// Locate the workspace overview.
			const overview = main.getByRole("region", {
				name: "Workspace overview",
			});

			const statCards = overview.locator('[data-slot="card"]');

			await expect(statCards).toHaveCount(4);

			// Verify each dashboard statistic.
			const statistics = [
				["Total projects", "1"],
				["Total tasks", "4"],
				["Completed tasks", "1"],
				["Overdue tasks", "1"],
			];

			for (const [label, value] of statistics) {
				const card = statCards.filter({
					has: page.getByText(label, {
						exact: true,
					}),
				});

				await expect(card).toBeVisible();

				await expect(
					card.getByText(value, {
						exact: true,
					}),
				).toBeVisible();
			}

			// Verify responsive statistic grid columns.
			await expect
				.poll(() =>
					statCards.first().evaluate((element) => {
						const grid = element.parentElement;

						return getComputedStyle(grid)
							.gridTemplateColumns.trim()
							.split(/\s+/).length;
					}),
				)
				.toBe(viewport.columns);

			// Verify all deadline groups.
			const deadlineGroups = [
				["Overdue", "Overdue task"],
				["Due today", "Today task"],
				["Upcoming", "Upcoming task"],
			];

			for (const [groupName, taskTitle] of deadlineGroups) {
				const group = main.getByRole("list", {
					name: groupName,
					exact: true,
				});

				await expect(
					group.getByText(taskTitle, {
						exact: true,
					}),
				).toBeVisible();

				await expect(
					group.getByRole("checkbox", {
						name: `Complete ${taskTitle}`,
						exact: true,
					}),
				).not.toBeChecked();
			}

			// Verify completed tasks are excluded from deadlines.
			await expect(
				main.getByText("Completed task", {
					exact: true,
				}),
			).toHaveCount(0);

			// Verify the accessible task status legend.
			const legend = main.getByRole("list", {
				name: "Task status distribution",
			});

			await expect(legend.getByRole("listitem")).toHaveCount(3);

			const statuses = [
				["Todo", "2"],
				["In Progress", "1"],
				["Done", "1"],
			];

			for (const [label, count] of statuses) {
				const item = legend.getByRole("listitem").filter({
					has: page.getByText(label, {
						exact: true,
					}),
				});

				await expect(
					item.getByText(count, {
						exact: true,
					}),
				).toBeVisible();
			}

			// Wait for the lazy chart renderer.
			await expect(
				main.getByText("Completed", {
					exact: true,
				}),
			).toBeVisible();

			// Verify project completion progress.
			const progress = main.getByRole("progressbar", {
				name: "Website redesign completion progress",
				exact: true,
			});

			await expect(progress).toBeVisible();

			await expect(progress).toHaveAttribute("aria-valuenow", "25");

			await expect(
				main.getByText("1 of 4 tasks completed", { exact: true }),
			).toBeVisible();

			// Verify navigation links.
			await expect(
				main.getByRole("link", {
					name: "View all tasks",
				}),
			).toHaveAttribute("href", "/tasks");

			await expect(
				main.getByRole("link", {
					name: "View all projects",
				}),
			).toHaveAttribute("href", "/projects");

			// Verify theme-aware card surfaces.
			await expectCardSurfaces(page);

			// Verify the dashboard fits the viewport.
			await expectNoHorizontalOverflow(page);
		});
	}
}

// Verify live theme switching across all dashboard cards.
test("updates dashboard surfaces when switching themes", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/");

	// Locate the authenticated account menu.
	const accountMenu = page.getByRole("button", {
		name: `${workspace.profile.name}, open account menu`,
		exact: true,
	});

	// Select an appearance through the account menu.
	async function selectTheme(label) {
		await accountMenu.click();

		await page
			.getByRole("menuitemradio", {
				name: label,
				exact: true,
			})
			.click();

		await expect(page.getByRole("menu")).toBeHidden();
	}

	// Initialize the light appearance.
	await selectTheme("Light");

	await expectTheme(page, "light");

	await expectCardSurfaces(page);

	const cards = getDashboardCards(page);

	// Capture the original light surface colors.
	const lightColors = await cards.evaluateAll((elements) =>
		elements.map((element) => getComputedStyle(element).backgroundColor),
	);

	// Switch the dashboard to dark appearance.
	await selectTheme("Dark");

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	// Verify that every dashboard card changes color.
	await expect
		.poll(async () => {
			const darkColors = await cards.evaluateAll((elements) =>
				elements.map(
					(element) => getComputedStyle(element).backgroundColor,
				),
			);

			return (
				darkColors.length === lightColors.length &&
				darkColors.every((color, index) => color !== lightColors[index])
			);
		})
		.toBe(true);

	// Verify persistence after refreshing the dashboard.
	await page.reload();

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	// Restore the original light appearance.
	await selectTheme("Light");

	await expectTheme(page, "light");

	// Verify the original surface colors are restored.
	await expect
		.poll(() =>
			cards.evaluateAll((elements) =>
				elements.map(
					(element) => getComputedStyle(element).backgroundColor,
				),
			),
		)
		.toEqual(lightColors);

	await expectNoHorizontalOverflow(page);
});
