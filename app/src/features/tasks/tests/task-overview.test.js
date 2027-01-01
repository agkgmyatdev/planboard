import assert from "node:assert/strict";

import { test } from "node:test";

import { getTaskOverviewStats } from "../task-overview.js";

// Verify unavailable task data.
test("preserves unavailable task overview statistics", () => {
	assert.equal(getTaskOverviewStats(undefined), null);

	assert.equal(getTaskOverviewStats(null), null);
});

// Verify an empty task collection.
test("returns zero overview statistics for an empty workspace", () => {
	assert.deepEqual(getTaskOverviewStats([]), {
		totalTasks: 0,
		todoTasks: 0,
		inProgressTasks: 0,
		completedTasks: 0,
	});
});

// Verify status counters and preserve the original task collection.
test("calculates and updates task overview statistics without mutating input", () => {
	const tasks = Object.freeze([
		Object.freeze({
			id: "1",
			status: "TODO",
		}),

		Object.freeze({
			id: "2",
			status: "TODO",
		}),

		Object.freeze({
			id: "3",
			status: "IN_PROGRESS",
		}),

		Object.freeze({
			id: "4",
			status: "DONE",
		}),
	]);

	// Verify the initial task statistics.
	assert.deepEqual(getTaskOverviewStats(tasks), {
		totalTasks: 4,
		todoTasks: 2,
		inProgressTasks: 1,
		completedTasks: 1,
	});

	// Simulate completing an in-progress task.
	const updatedTasks = tasks.map((task) =>
		task.id === "3"
			? {
					...task,
					status: "DONE",
				}
			: task,
	);

	// Verify recalculated task statistics.
	assert.deepEqual(getTaskOverviewStats(updatedTasks), {
		totalTasks: 4,
		todoTasks: 2,
		inProgressTasks: 0,
		completedTasks: 2,
	});

	// Verify the original task collection remains unchanged.
	assert.equal(tasks[2].status, "IN_PROGRESS");
});
