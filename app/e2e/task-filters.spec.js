import { test, expect } from "./fixtures/workspace.js";

import { FILTER_NOW, seedFilterWorkspace } from "./fixtures/filter-data.js";

import { openFilters, selectFilter } from "./fixtures/filter-controls.js";

const titles = [
	"Publish release",
	"Draft copy",
	"Build layout",
	"Audit accessibility",
	"Research competitors",
	"Organize notes",
];

// Keep deadline calculations independent of the host timezone.
test.use({ timezoneId: "UTC" });

function checkbox(page, title) {
	return page.getByRole("checkbox", {
		name: `Complete ${title}`,
		exact: true,
	});
}

// Verify which tasks remain visible after filtering.
async function expectTasks(page, expected) {
	for (const title of titles) {
		if (expected.includes(title)) {
			await expect(checkbox(page, title)).toBeVisible();
		} else {
			await expect(checkbox(page, title)).toHaveCount(0);
		}
	}
}

// Verify task ordering inside the same project.
async function expectBetaOrder(page, expected) {
	const list = page.getByRole("list", {
		name: "Beta Website tasks",
	});

	const items = list.getByRole("checkbox");

	await expect(items).toHaveCount(expected.length);

	for (let i = 0; i < expected.length; i++) {
		await expect(items.nth(i)).toHaveAccessibleName(
			`Complete ${expected[i]}`,
		);
	}
}

// Prepare fresh data and a predictable calendar date.
test.beforeEach(async ({ page, workspace }) => {
	seedFilterWorkspace(workspace);

	await page.clock.setFixedTime(new Date(FILTER_NOW));

	await workspace.signIn("/tasks");

	await expectTasks(page, titles);
});

// Filtering must remain a read-only operation.
test.afterEach(({ workspace }) => {
	expect(
		workspace.projectRequests.every(({ method }) => method === "GET"),
	).toBe(true);

	expect(workspace.taskRequests.every(({ method }) => method === "GET")).toBe(
		true,
	);
});

test("searches tasks by title and description", async ({ page }) => {
	const search = page.getByRole("searchbox", {
		name: "Search tasks",
	});

	await search.fill("  DRAFT  ");

	await expectTasks(page, ["Draft copy"]);

	await search.fill("keyboard navigation");

	await expectTasks(page, ["Audit accessibility"]);
});

test("filters tasks by status without changing full project progress", async ({
	page,
}) => {
	const progress = page.getByRole("progressbar", {
		name: "Beta Website completion progress",
	});

	await expect(progress).toHaveAttribute("aria-valuenow", "33");

	await openFilters(page);

	await selectFilter(page, "Status", "Done");

	await expectTasks(page, ["Publish release", "Audit accessibility"]);

	await expect(progress).toHaveAttribute("aria-valuenow", "33");

	await expect(
		page.getByText("1 of 3 tasks completed", { exact: true }),
	).toBeVisible();

	await selectFilter(page, "Status", "In Progress");

	await expectTasks(page, ["Build layout"]);

	await selectFilter(page, "Status", "Todo");

	await expectTasks(page, [
		"Draft copy",
		"Research competitors",
		"Organize notes",
	]);

	await selectFilter(page, "Status", "All statuses");

	await expectTasks(page, titles);
});

test("filters tasks by priority", async ({ page }) => {
	await openFilters(page);

	for (const [option, expected] of [
		["High", ["Draft copy"]],
		["Medium", ["Publish release", "Build layout", "Organize notes"]],
		["Low", ["Audit accessibility", "Research competitors"]],
		["All priorities", titles],
	]) {
		await selectFilter(page, "Priority", option);

		await expectTasks(page, expected);
	}
});

test("filters project-assigned and unassigned tasks", async ({ page }) => {
	await openFilters(page);

	await selectFilter(page, "Project", "Beta Website");

	await expectTasks(page, [
		"Draft copy",
		"Build layout",
		"Audit accessibility",
	]);

	await selectFilter(page, "Project", "No project");

	await expectTasks(page, ["Organize notes"]);

	await selectFilter(page, "Project", "Gamma Archive");

	await expect(
		page.getByRole("heading", { name: "No matching tasks" }),
	).toBeVisible();

	await selectFilter(page, "Project", "All projects");

	await expectTasks(page, titles);
});

test("filters deadlines using a fixed calendar date", async ({ page }) => {
	await openFilters(page);

	for (const [option, expected] of [
		["Overdue", ["Draft copy"]],
		["Due today", ["Build layout"]],
		["Upcoming", ["Research competitors"]],
		["No due date", ["Organize notes"]],
		["All deadlines", titles],
	]) {
		await selectFilter(page, "Due date", option);

		await expectTasks(page, expected);
	}
});

test("sorts tasks within their project group", async ({ page }) => {
	await expectBetaOrder(page, [
		"Build layout",
		"Audit accessibility",
		"Draft copy",
	]);

	await openFilters(page);

	for (const [option, expected] of [
		["Oldest first", ["Draft copy", "Audit accessibility", "Build layout"]],
		["Due date", ["Audit accessibility", "Draft copy", "Build layout"]],
		[
			"Highest priority",
			["Draft copy", "Build layout", "Audit accessibility"],
		],
		["Title A-Z", ["Audit accessibility", "Build layout", "Draft copy"]],
		["Newest first", ["Build layout", "Audit accessibility", "Draft copy"]],
	]) {
		await selectFilter(page, "Sort by", option);

		await expectBetaOrder(page, expected);
	}
});

test("combines task filters and resets an empty result", async ({ page }) => {
	const search = page.getByRole("searchbox", {
		name: "Search tasks",
	});

	await openFilters(page);

	await selectFilter(page, "Status", "Todo");
	await selectFilter(page, "Priority", "High");
	await selectFilter(page, "Project", "Beta Website");

	await expectTasks(page, ["Draft copy"]);

	await search.fill("unmatched search");

	await expect(
		page.getByRole("heading", { name: "No matching tasks" }),
	).toBeVisible();

	await page
		.getByRole("button", { name: "Reset filters", exact: true })
		.click();

	await expect(search).toHaveValue("");

	await expect(
		page.getByRole("combobox", { name: "Status", exact: true }),
	).toHaveText("All statuses");

	await expectTasks(page, titles);
});

test("clears advanced filters while the panel is collapsed", async ({
	page,
}) => {
	await openFilters(page);

	await selectFilter(page, "Priority", "High");

	await expectTasks(page, ["Draft copy"]);

	await page.getByRole("button", { name: /^Filters/ }).click();

	await page.getByRole("button", { name: "Clear all", exact: true }).click();

	await expectTasks(page, titles);
});

test("removes an individual active filter while preserving other filters", async ({
	page,
}) => {
	// Open the advanced task filters.
	await openFilters(page);

	// Apply two independent filters.
	await selectFilter(page, "Status", "Todo");

	await selectFilter(page, "Priority", "High");

	// Verify the combined filter result.
	await expectTasks(page, ["Draft copy"]);

	// Collapse the advanced filter panel.
	await page
		.getByRole("button", {
			name: /^Filters/,
		})
		.click();

	// Locate the active filter chips.
	const activeFilters = page.getByRole("group", {
		name: "Active filters",
		exact: true,
	});

	const statusFilter = activeFilters.getByRole("button", {
		name: "Remove status filter: Todo",
		exact: true,
	});

	const priorityFilter = activeFilters.getByRole("button", {
		name: "Remove priority filter: High",
		exact: true,
	});

	await expect(statusFilter).toBeVisible();

	await expect(priorityFilter).toBeVisible();

	// Remove only the priority filter.
	await priorityFilter.click();

	// Verify that the status filter is preserved.
	await expect(priorityFilter).toHaveCount(0);

	await expect(statusFilter).toBeVisible();

	await expectTasks(page, [
		"Draft copy",
		"Research competitors",
		"Organize notes",
	]);

	// Verify keyboard focus restoration.
	await expect(
		page.getByRole("searchbox", {
			name: "Search tasks",
			exact: true,
		}),
	).toBeFocused();

	// Remove the remaining status filter.
	await statusFilter.click();

	// Verify that all tasks become visible again.
	await expect(activeFilters).toHaveCount(0);

	await expectTasks(page, titles);
});
