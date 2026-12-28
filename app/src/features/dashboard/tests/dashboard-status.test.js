import assert from "node:assert/strict";
import { test } from "node:test";

import { getDashboardStatus } from "../dashboard-status.js";

// Define safe query state fixtures.
const pending = {
	isPending: true,
};

const loaded = {
	data: [],
};

const failed = {
	isError: true,
	error: new Error("private"),
};

// Verify the combined initial loading announcement.
test("combines initial dashboard loading messages", () => {
	assert.equal(
		getDashboardStatus(pending, pending),

		"Loading project statistics... Loading task statistics...",
	);
});

// Verify independent project and task completion.
test("announces independent resource completion", () => {
	assert.equal(
		getDashboardStatus(loaded, pending),

		"Loaded project statistics. Loading task statistics...",
	);

	assert.equal(
		getDashboardStatus(pending, loaded),

		"Loading project statistics... Loaded task statistics.",
	);
});

// Ensure empty collections are not treated as unavailable data.
test("treats empty collections as loaded data", () => {
	assert.equal(
		getDashboardStatus(loaded, loaded),

		"Loaded project statistics. Loaded task statistics.",
	);
});

// Distinguish paused requests from active loading.
test("distinguishes paused requests from active loading", () => {
	assert.equal(
		getDashboardStatus(
			{
				isPending: true,
				fetchStatus: "paused",
			},
			pending,
		),

		"Waiting for a connection to load project statistics... Loading task statistics...",
	);
});

// Avoid duplicate error announcements and raw error exposure.
test("does not repeat errors or expose exception details", () => {
	assert.equal(
		getDashboardStatus(failed, failed),

		"",
	);

	assert.equal(
		getDashboardStatus(failed, loaded),

		"Loaded task statistics.",
	);

	assert.equal(
		getDashboardStatus(loaded, failed),

		"Loaded project statistics.",
	);
});

// Preserve cached data without reporting unsuccessful refreshes as loaded.
test("does not report failed cached data as newly loaded", () => {
	assert.equal(
		getDashboardStatus(
			{
				data: [],
				isError: true,
			},
			loaded,
		),

		"Loaded task statistics.",
	);

	assert.equal(
		getDashboardStatus(loaded, loaded),

		"Loaded project statistics. Loaded task statistics.",
	);
});

// Avoid unnecessary announcement changes during background refreshes.
test("keeps announcements stable during normal background refreshes", () => {
	assert.equal(
		getDashboardStatus(
			{
				data: [{}],
				isFetching: true,
			},
			{
				data: [{}, {}],
				isFetching: true,
			},
		),

		getDashboardStatus(loaded, loaded),
	);
});
