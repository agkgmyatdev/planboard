import { test, expect } from "./fixtures/workspace.js";

import { seedFilterWorkspace } from "./fixtures/filter-data.js";

import { installApiFault } from "./fixtures/api-faults.js";

// Locate an individual project overview statistic.
function getStatistic(page, label) {
	return page
		.getByRole("region", {
			name: "Project overview",
			exact: true,
		})
		.locator('[data-slot="card"]')
		.filter({
			has: page.getByText(label, {
				exact: true,
			}),
		});
}

// Verify the current project overview counts.
async function expectStatistics(page, total, inProgress, completed) {
	const statistics = [
		["Total projects", total],
		["In progress", inProgress],
		["Completed", completed],
	];

	for (const [label, value] of statistics) {
		await expect(
			getStatistic(page, label).getByText(String(value), {
				exact: true,
			}),
		).toBeVisible();
	}
}

// Initialize isolated project and task records.
test.beforeEach(({ workspace }) => {
	seedFilterWorkspace(workspace);
});

// Test 1: Verify the empty project state.
test("displays zero statistics when no projects exist", async ({
	page,
	workspace,
}) => {
	// Initialize an empty workspace.
	workspace.projects = [];

	workspace.tasks = [];

	await workspace.signIn("/projects");

	// Verify the empty resource state.
	await expect(
		page.getByRole("heading", {
			name: "No projects yet",
			exact: true,
		}),
	).toBeVisible();

	// Verify real zero values instead of unavailable values.
	await expectStatistics(page, 0, 0, 0);
});

// Test 2: Verify that search does not change global statistics.
test("preserves overview statistics while searching projects", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects");

	await expectStatistics(page, 4, 1, 1);

	const search = page.getByRole("searchbox", {
		name: "Search projects",
		exact: true,
	});

	const projectList = page.getByRole("region", {
		name: "Project list",
		exact: true,
	});

	// Search for a single project.
	await search.fill("Beta Website");

	await expect(projectList.locator('[data-slot="card"]')).toHaveCount(1);

	await expect(
		projectList.getByText("Beta Website", {
			exact: true,
		}),
	).toBeVisible();

	// Overview statistics must represent all projects.
	await expectStatistics(page, 4, 1, 1);

	// Clear the active search.
	await page
		.getByRole("button", {
			name: "Clear all",
			exact: true,
		})
		.click();

	await expect(search).toHaveValue("");

	await expect(search).toBeFocused();

	await expect(projectList.locator('[data-slot="card"]')).toHaveCount(4);

	await expectStatistics(page, 4, 1, 1);
});

// Test 3: Verify statistics after project mutations.
test("updates overview after creating and deleting projects", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects");

	await expectStatistics(page, 4, 1, 1);

	// Open the project creation dialog.
	await page
		.getByRole("button", {
			name: "New project",
			exact: true,
		})
		.click();

	const createDialog = page.getByRole("dialog", {
		name: "New project",
		exact: true,
	});

	await createDialog.getByLabel("Project name").fill("Regression Project");

	// Create an empty project.
	await createDialog
		.getByRole("button", {
			name: "Create project",
			exact: true,
		})
		.click();

	await expect(createDialog).toBeHidden();

	await expect(
		page.getByText("Regression Project", {
			exact: true,
		}),
	).toBeVisible();

	// Only the total project count should increase.
	await expectStatistics(page, 5, 1, 1);

	// Open the actions of a completed project.
	await page
		.getByRole("button", {
			name: "Actions for Alpha Launch",
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: "Delete project",
			exact: true,
		})
		.click();

	const deleteDialog = page.getByRole("alertdialog", {
		name: "Delete Alpha Launch?",
		exact: true,
	});

	// Confirm deletion of the disposable test project.
	await deleteDialog
		.getByRole("button", {
			name: "Delete",
			exact: true,
		})
		.click();

	await expect(deleteDialog).toBeHidden();

	await expect(
		page.getByText("Alpha Launch", {
			exact: true,
		}),
	).toHaveCount(0);

	// Verify that total and completed counts decrease.
	await expectStatistics(page, 4, 1, 0);
});

// Test 4: Verify unavailable statistics and recovery.
test("preserves project totals when task statistics fail", async ({
	page,
	workspace,
}) => {
	// Simulate a failure loading the task collection.
	const fault = await installApiFault(page, {
		pathname: "/api/tasks",
		status: 500,
	});

	await workspace.signIn("/projects");

	// The project collection should remain available.
	await expect(
		getStatistic(page, "Total projects").getByText("4", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByText("Project statistics could not be loaded.", {
			exact: true,
		}),
	).toBeVisible();

	// Do not display misleading zero counts.
	for (const label of ["In progress", "Completed"]) {
		await expect(
			getStatistic(page, label).getByText("—", {
				exact: true,
			}),
		).toBeVisible();
	}

	// Restore the isolated task API.
	fault.recover();

	await page
		.getByRole("button", {
			name: "Retry",
			exact: true,
		})
		.click();

	// Verify recovery of the project statistics.
	await expectStatistics(page, 4, 1, 1);

	await expect(
		page.getByText("Project statistics could not be loaded.", {
			exact: true,
		}),
	).toHaveCount(0);
});
