import { test, expect } from "./fixtures/workspace.js";

import { seedFilterWorkspace } from "./fixtures/filter-data.js";

import { openFilters, selectFilter } from "./fixtures/filter-controls.js";

const projectNames = [
	"Alpha Launch",
	"Beta Website",
	"Delta Research",
	"Gamma Archive",
];

// Locate project card headings.
function cards(page) {
	return page.getByRole("heading", { level: 2 }).filter({
		has: page.getByRole("button", {
			name: /Alpha Launch|Beta Website|Delta Research|Gamma Archive/,
		}),
	});
}

// Verify which projects are displayed.
async function expectProjects(page, names) {
	await expect(cards(page)).toHaveCount(names.length);

	for (const name of projectNames) {
		const project = page.getByText(name, { exact: true });

		if (names.includes(name)) {
			await expect(project).toBeVisible();
		} else {
			await expect(project).toHaveCount(0);
		}
	}
}

// Verify the order of displayed project cards.
async function expectOrder(page, names) {
	await expect(cards(page)).toHaveCount(names.length);

	for (let i = 0; i < names.length; i++) {
		await expect(
			cards(page).nth(i).getByText(names[i], { exact: true }),
		).toBeVisible();
	}
}

// Initialize an isolated workspace.
test.beforeEach(async ({ page, workspace }) => {
	seedFilterWorkspace(workspace);

	await workspace.signIn("/projects");

	await expectProjects(page, projectNames);

	await expect(
		page.getByRole("progressbar", {
			name: "Beta Website completion progress",
		}),
	).toHaveAttribute("aria-valuenow", "33");
});

// Ensure filters do not modify server data.
test.afterEach(({ workspace }) => {
	expect(
		workspace.projectRequests.every(({ method }) => method === "GET"),
	).toBe(true);

	expect(workspace.taskRequests.every(({ method }) => method === "GET")).toBe(
		true,
	);
});

test("searches projects by name and description", async ({ page }) => {
	const search = page.getByRole("searchbox", {
		name: "Search projects",
	});

	await search.fill("  BETA  ");

	await expectProjects(page, ["Beta Website"]);

	await search.fill("market analysis");

	await expectProjects(page, ["Delta Research"]);
});

test("filters projects by derived completion status", async ({ page }) => {
	await openFilters(page);

	for (const [option, expected] of [
		["Completed", ["Alpha Launch"]],
		["In progress", ["Beta Website"]],
		["Not started", ["Delta Research"]],
		["No tasks", ["Gamma Archive"]],
		["All statuses", projectNames],
	]) {
		await selectFilter(page, "Status", option);

		await expectProjects(page, expected);
	}
});

test("sorts projects by date, name, and completion", async ({ page }) => {
	await expectOrder(page, [
		"Gamma Archive",
		"Beta Website",
		"Alpha Launch",
		"Delta Research",
	]);

	await openFilters(page);

	await selectFilter(page, "Sort by", "Oldest first");

	await expectOrder(page, [
		"Delta Research",
		"Alpha Launch",
		"Beta Website",
		"Gamma Archive",
	]);

	await selectFilter(page, "Sort by", "Name A-Z");

	await expectOrder(page, projectNames);

	await selectFilter(page, "Sort by", "Newest first");

	await expectOrder(page, [
		"Gamma Archive",
		"Beta Website",
		"Alpha Launch",
		"Delta Research",
	]);

	await selectFilter(page, "Sort by", "Highest progress");

	await expectOrder(page, [
		"Alpha Launch",
		"Beta Website",
		"Delta Research",
		"Gamma Archive",
	]);
});

test("shows an empty search result and resets filters", async ({ page }) => {
	const search = page.getByRole("searchbox", {
		name: "Search projects",
	});

	await search.fill("unmatched search");

	await expect(
		page.getByRole("heading", { name: "No matching projects" }),
	).toBeVisible();

	await page
		.getByRole("button", { name: "Reset filters", exact: true })
		.click();

	await expect(search).toHaveValue("");

	await expectProjects(page, projectNames);
});

test("combines project search and status and clears all", async ({ page }) => {
	const search = page.getByRole("searchbox", {
		name: "Search projects",
	});

	await search.fill("website");

	await openFilters(page);

	await selectFilter(page, "Status", "Completed");

	await expect(
		page.getByRole("heading", { name: "No matching projects" }),
	).toBeVisible();

	await selectFilter(page, "Status", "In progress");

	await expectProjects(page, ["Beta Website"]);

	await page.getByRole("button", { name: "Clear all", exact: true }).click();

	await expect(search).toHaveValue("");

	await expect(
		page.getByRole("combobox", { name: "Status", exact: true }),
	).toHaveText("All statuses");

	await expectProjects(page, projectNames);
});
