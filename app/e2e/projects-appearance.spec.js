import { test, expect } from "./fixtures/workspace.js";

import { seedFilterWorkspace } from "./fixtures/filter-data.js";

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

// Define the expected project statuses.
const expectedProjects = [
	{
		name: "Alpha Launch",
		status: "All tasks completed",
		progress: "100",
		color: "--task-done",
	},

	{
		name: "Beta Website",
		status: "In progress",
		progress: "33",
		color: "--task-in-progress",
	},

	{
		name: "Delta Research",
		status: "Not started",
		progress: "0",
		color: "--task-todo",
	},

	{
		name: "Gamma Archive",
		status: "No tasks",
		progress: "0",
		color: "--muted-foreground",
	},
];

// Initialize isolated project and task records.
test.beforeEach(({ workspace }) => {
	seedFilterWorkspace(workspace);
});

// Verify the expected application theme.
async function expectTheme(page, theme) {
	await expect(page.locator("html")).toHaveClass(
		new RegExp(`\\b${theme}\\b`),
	);
}

// Resolve an active theme token through computed styles.
async function resolveThemeColor(page, token, property = "background-color") {
	return page.evaluate(
		({ token, property }) => {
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

// Locate the project overview section.
function getOverview(page) {
	return page.getByRole("region", {
		name: "Project overview",
		exact: true,
	});
}

// Locate the project list section.
function getProjectList(page) {
	return page.getByRole("region", {
		name: "Project list",
		exact: true,
	});
}

// Locate a project card by its exact name.
function getProjectCard(page, name) {
	return getProjectList(page)
		.locator('[data-slot="card"]')
		.filter({
			has: page.getByRole("button", {
				name,
				exact: true,
			}),
		});
}

// Locate all project page cards.
function getCards(page) {
	return page.getByRole("main").locator('[data-slot="card"]');
}

// Locate the project filter panel.
function getFilterPanel(page) {
	return page
		.getByRole("main")
		.locator('[data-slot="collapsible"]')
		.filter({
			has: page.getByRole("searchbox", {
				name: "Search projects",
				exact: true,
			}),
		})
		.locator("..");
}

// Verify every project page surface.
async function expectCardSurfaces(page) {
	const cards = getCards(page);

	// Three overview cards and four project cards.
	await expect(cards).toHaveCount(7);

	const expectedColor = await resolveThemeColor(page, "--card");

	for (const card of await cards.all()) {
		await expect(card).toHaveCSS("background-color", expectedColor);
	}

	// Verify the project filter panel uses the same theme.
	await expect(getFilterPanel(page)).toHaveCSS(
		"background-color",
		expectedColor,
	);
}

// Read all rendered project card and filter panel colors.
async function readSurfaceColors(page) {
	const cardColors = await getCards(page).evaluateAll((elements) =>
		elements.map((element) => getComputedStyle(element).backgroundColor),
	);

	const filterColor = await getFilterPanel(page).evaluate(
		(element) => getComputedStyle(element).backgroundColor,
	);

	return [...cardColors, filterColor];
}

// Verify the page fits the current viewport.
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

// Verify a dialog or menu stays inside the viewport.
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

// Verify a modal uses the active theme.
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

// Verify the project overview statistics.
async function expectOverviewStatistics(page) {
	const overview = getOverview(page);

	const cards = overview.locator('[data-slot="card"]');

	await expect(cards).toHaveCount(3);

	const statistics = [
		{
			label: "Total projects",
			value: "4",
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
		const card = cards.filter({
			has: page.getByText(statistic.label, {
				exact: true,
			}),
		});

		const value = card.getByText(statistic.value, {
			exact: true,
		});

		await expect(value).toBeVisible();

		if (statistic.color) {
			const color = await resolveThemeColor(
				page,
				statistic.color,
				"color",
			);

			await expect(value).toHaveCSS("color", color);
		}
	}
}

// Open a project action without modifying data.
async function openProjectAction(page, projectName, action) {
	await getProjectCard(page, projectName)
		.getByRole("button", {
			name: `Actions for ${projectName}`,
			exact: true,
		})
		.click();

	const menu = page.getByRole("menu");

	await expectWithinViewport(page, menu);

	await menu
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();
}

// Select an application theme through the account menu.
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

// Verify every combination of theme and viewport.
for (const theme of themes) {
	for (const viewport of viewports) {
		test(`renders projects in ${theme} mode on ${viewport.name}`, async ({
			page,
			workspace,
		}) => {
			// Configure the target viewport.
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			// Initialize a predictable theme.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Open the isolated authenticated workspace.
			await workspace.signIn("/projects");

			await expectTheme(page, theme);

			const main = page.getByRole("main");

			// Verify the page heading.
			await expect(
				main.getByRole("heading", {
					name: "Projects",
					level: 1,
					exact: true,
				}),
			).toBeVisible();

			// Verify the primary project creation action.
			const createButton = main.getByRole("button", {
				name: "New project",
				exact: true,
			});

			await expect(createButton).toBeVisible();

			await expect(createButton).toHaveAttribute(
				"aria-haspopup",
				"dialog",
			);

			// Verify the project overview.
			await expectOverviewStatistics(page);

			const overview = getOverview(page);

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

			// Verify the project list.
			const list = getProjectList(page);

			await expect(list.locator('[data-slot="card"]')).toHaveCount(4);

			// Resolve the shared progress indicator color.
			const progressColor = await resolveThemeColor(page, "--task-done");

			// Verify project statuses and completion progress.
			for (const project of expectedProjects) {
				const card = getProjectCard(page, project.name);

				await expect(card).toBeVisible();

				const status = card.getByRole("status");

				await expect(status).toHaveText(project.status);

				const statusColor = await resolveThemeColor(
					page,
					project.color,
					"color",
				);

				await expect(status).toHaveCSS("color", statusColor);

				const progress = card.getByRole("progressbar", {
					name: `${project.name} completion progress`,
					exact: true,
				});

				await expect(progress).toHaveAttribute(
					"aria-valuenow",
					project.progress,
				);

				await expect(
					progress.locator('[data-slot="progress-indicator"]'),
				).toHaveCSS("background-color", progressColor);
			}

			// Verify the rendered theme surfaces.
			await expectCardSurfaces(page);

			// Verify expandable project details.
			const betaCard = getProjectCard(page, "Beta Website");

			const trigger = betaCard.getByRole("button", {
				name: "Beta Website",
				exact: true,
			});

			await expect(trigger).toHaveAttribute("aria-expanded", "false");

			await trigger.click();

			await expect(trigger).toHaveAttribute("aria-expanded", "true");

			await expect(
				betaCard.getByText("Responsive redesign", {
					exact: true,
				}),
			).toBeVisible();

			await expectNoHorizontalOverflow(page);

			// Collapse the project details again.
			await trigger.click();

			await expect(trigger).toHaveAttribute("aria-expanded", "false");

			// Verify the advanced filter controls.
			const filters = main.getByRole("button", {
				name: /^Filters/,
			});

			await expect(filters).toHaveAttribute("aria-expanded", "false");

			await filters.click();

			await expect(
				main.getByRole("combobox", {
					name: "Status",
					exact: true,
				}),
			).toBeVisible();

			await expect(
				main.getByRole("combobox", {
					name: "Sort by",
					exact: true,
				}),
			).toBeVisible();

			await expectNoHorizontalOverflow(page);

			await filters.click();

			// Verify the create project dialog.
			await createButton.click();

			const createDialog = page.getByRole("dialog", {
				name: "New project",
				exact: true,
			});

			await expectDialogAppearance(page, createDialog);

			await expect(createDialog.getByLabel("Project name")).toBeVisible();

			// Verify the initial project color selection.
			await expect(
				createDialog.getByRole("button", {
					name: "Indigo",
					exact: true,
				}),
			).toHaveAttribute("aria-pressed", "true");

			// Close without creating a project.
			await createDialog
				.getByRole("button", {
					name: "Cancel",
					exact: true,
				})
				.click();

			await expect(createDialog).toBeHidden();

			await expect(createButton).toBeFocused();

			// Verify the edit project dialog.
			await openProjectAction(page, "Beta Website", "Edit project");

			const editDialog = page.getByRole("dialog", {
				name: "Edit project",
				exact: true,
			});

			await expectDialogAppearance(page, editDialog);

			await expect(editDialog.getByLabel("Project name")).toHaveValue(
				"Beta Website",
			);

			await editDialog
				.getByRole("button", {
					name: "Cancel",
					exact: true,
				})
				.click();

			await expect(editDialog).toBeHidden();

			// Verify the delete confirmation dialog.
			await openProjectAction(page, "Beta Website", "Delete project");

			const deleteDialog = page.getByRole("alertdialog", {
				name: "Delete Beta Website?",
				exact: true,
			});

			await expectDialogAppearance(page, deleteDialog);

			await expect(
				deleteDialog.getByRole("button", {
					name: "Delete",
					exact: true,
				}),
			).toBeVisible();

			// Cancel without deleting project data.
			await deleteDialog
				.getByRole("button", {
					name: "Cancel",
					exact: true,
				})
				.click();

			await expect(deleteDialog).toBeHidden();

			// Verify restoration of the original action focus.
			await expect(
				betaCard.getByRole("button", {
					name: "Actions for Beta Website",
					exact: true,
				}),
			).toBeFocused();

			await expectNoHorizontalOverflow(page);

			// Ensure appearance tests never modify resources.
			expect(
				workspace.projectRequests.filter(
					({ method }) => method !== "GET",
				),
			).toEqual([]);

			expect(
				workspace.taskRequests.filter(({ method }) => method !== "GET"),
			).toEqual([]);
		});
	}
}

// Verify live theme switching and persistence.
test("updates project surfaces when switching themes", async ({
	page,
	workspace,
}) => {
	await page.setViewportSize({
		width: 1440,
		height: 900,
	});

	await workspace.signIn("/projects");

	// Initialize the light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectCardSurfaces(page);

	// Capture the original surface colors.
	const lightColors = await readSurfaceColors(page);

	// Switch the application to dark appearance.
	await selectTheme(page, workspace, "Dark");

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	// Verify that all project surfaces change appearance.
	await expect
		.poll(async () => {
			const darkColors = await readSurfaceColors(page);

			return (
				darkColors.length === lightColors.length &&
				darkColors.every((color, index) => color !== lightColors[index])
			);
		})
		.toBe(true);

	// Verify the persisted appearance preference.
	await expect
		.poll(() =>
			page.evaluate(() => localStorage.getItem("planboard-theme")),
		)
		.toBe("dark");

	// Reload and verify the saved theme.
	await page.reload();

	await expectTheme(page, "dark");

	await expectCardSurfaces(page);

	await expectOverviewStatistics(page);

	// Restore the original light appearance.
	await selectTheme(page, workspace, "Light");

	await expectTheme(page, "light");

	await expectCardSurfaces(page);

	// Verify the original colors are restored.
	await expect.poll(() => readSurfaceColors(page)).toEqual(lightColors);

	await expectNoHorizontalOverflow(page);
});
