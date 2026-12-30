import test from "node:test";
import assert from "node:assert/strict";

import {
	getTodayTaskGroups,
	getTodayCompletionStats,
} from "../planner-utils.js";

// Use a fixed local calendar date.
const now = new Date(2026, 11, 28, 12);

// Test 1: Preserve unavailable task data.
test("returns null when task groups are unavailable", () => {
	assert.equal(getTodayCompletionStats(null), null);
});

// Test 2: Handle an empty schedule.
test("returns zero progress for an empty schedule", () => {
	const groups = getTodayTaskGroups([], now);

	assert.deepEqual(getTodayCompletionStats(groups), {
		totalTasks: 0,
		completedTasks: 0,
		remainingTasks: 0,
		percentage: 0,
		isComplete: false,
	});
});

// Test 3: Calculate partial completion progress.
test("calculates progress for tasks due today", () => {
	const groups = {
		overdue: [],
		today: [{ id: "1" }, { id: "2" }],
		completed: [{ id: "3" }],
	};

	assert.deepEqual(getTodayCompletionStats(groups), {
		totalTasks: 3,
		completedTasks: 1,
		remainingTasks: 2,
		percentage: 33,
		isComplete: false,
	});
});

// Test 4: Detect full completion.
test("reports full progress when today's tasks are done", () => {
	const groups = {
		overdue: [],
		today: [],
		completed: [{ id: "1" }, { id: "2" }],
	};

	assert.deepEqual(getTodayCompletionStats(groups), {
		totalTasks: 2,
		completedTasks: 2,
		remainingTasks: 0,
		percentage: 100,
		isComplete: true,
	});
});

// Test 5: Exclude tasks not scheduled for today.
test("excludes overdue, future and undated tasks", () => {
	const tasks = [
		{
			id: "1",
			status: "TODO",
			dueDate: "2026-12-27",
		},
		{
			id: "2",
			status: "DONE",
			dueDate: "2026-12-27",
		},
		{
			id: "3",
			status: "TODO",
			dueDate: "2026-12-28",
		},
		{
			id: "4",
			status: "DONE",
			dueDate: "2026-12-28",
		},
		{
			id: "5",
			status: "TODO",
			dueDate: "2026-12-29",
		},
		{
			id: "6",
			status: "TODO",
			dueDate: null,
		},
	];

	const groups = getTodayTaskGroups(tasks, now);

	const stats = getTodayCompletionStats(groups);

	assert.equal(stats.totalTasks, 2);

	assert.equal(stats.completedTasks, 1);

	assert.equal(stats.percentage, 50);
});

// Test 6: Recalculate progress after reopening a task.
test("updates progress when a completed task is reopened", () => {
	const task = {
		id: "1",
		status: "DONE",
		dueDate: "2026-12-28",
	};

	const completed = getTodayCompletionStats(getTodayTaskGroups([task], now));

	const reopened = getTodayCompletionStats(
		getTodayTaskGroups([{ ...task, status: "TODO" }], now),
	);

	assert.equal(completed.percentage, 100);

	assert.equal(reopened.percentage, 0);

	assert.equal(reopened.remainingTasks, 1);

	assert.equal(reopened.isComplete, false);
});
