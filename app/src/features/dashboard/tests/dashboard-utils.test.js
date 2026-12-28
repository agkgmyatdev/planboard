import { test } from "node:test";

import assert from "node:assert/strict";

import {
	getDashboardGreeting,
	syncDashboardClock,
	getDashboardTaskStats,
	getDashboardProjectProgress,
	getDashboardDeadlineGroups,
} from "../dashboard-utils.js";

// Use a fixed local calendar date for deterministic tests.
const now = new Date(2026, 11, 24, 12);

// Create sample tasks without using the database.
const tasks = [
	{
		id: "1",
		status: "TODO",
		projectId: "p1",
		dueDate: "2026-12-23",
	},
	{
		id: "2",
		status: "IN_PROGRESS",
		projectId: "p1",
		dueDate: "2026-12-24",
	},
	{
		id: "3",
		status: "DONE",
		projectId: "p1",
		dueDate: "2026-12-20",
	},
	{
		id: "4",
		status: "TODO",
		projectId: null,
		dueDate: "2026-12-31",
	},
	{
		id: "5",
		status: "TODO",
		projectId: null,
		dueDate: "2027-01-01",
	},
	{
		id: "6",
		status: "TODO",
		projectId: null,
		dueDate: null,
	},
];

// Test 1: Verify the calculated workspace statistics.
test("calculates dashboard statistics", () => {
	assert.deepEqual(getDashboardTaskStats(tasks, now), {
		totalTasks: 6,
		todoTasks: 4,
		inProgressTasks: 1,
		completedTasks: 1,
		remainingTasks: 5,
		overdueTasks: 1,
		dueTodayTasks: 1,
		percentage: 16,
	});
});

// Test 2: Verify statistics for an empty workspace.
test("returns zero statistics for an empty workspace", () => {
	assert.deepEqual(getDashboardTaskStats([], now), {
		totalTasks: 0,
		todoTasks: 0,
		inProgressTasks: 0,
		completedTasks: 0,
		remainingTasks: 0,
		overdueTasks: 0,
		dueTodayTasks: 0,
		percentage: 0,
	});
});

// Test 3: Verify greeting transitions at local time boundaries.
test("generates greetings at local time boundaries", () => {
	assert.equal(
		getDashboardGreeting(new Date(2026, 11, 24, 11, 59)),
		"Good morning",
	);

	assert.equal(
		getDashboardGreeting(new Date(2026, 11, 24, 12)),
		"Good afternoon",
	);

	assert.equal(
		getDashboardGreeting(new Date(2026, 11, 24, 18)),
		"Good evening",
	);
});

// Test 4: Verify individual project completion statistics.
test("calculates project progress and includes empty projects", () => {
	const projects = [
		{
			id: "p1",
			name: "Frontend",
			createdAt: "2026-12-01",
		},
		{
			id: "p2",
			name: "Backend",
			createdAt: "2026-12-02",
		},
	];

	const result = getDashboardProjectProgress(projects, tasks);

	// Verify newest-first sorting.
	assert.deepEqual(
		result.map(({ project }) => project.id),
		["p2", "p1"],
	);

	// Verify projects without assigned tasks.
	assert.deepEqual(result[0].stats, {
		totalTasks: 0,
		completedTasks: 0,
		remainingTasks: 0,
		percentage: 0,
	});

	// Verify projects with assigned tasks.
	assert.deepEqual(result[1].stats, {
		totalTasks: 3,
		completedTasks: 1,
		remainingTasks: 2,
		percentage: 33,
	});

	// Verify that the original array is unchanged.
	assert.equal(projects[0].id, "p1");
});

// Test 5: Verify deadline grouping and the seven-day boundary.
test("groups deadlines and respects the seven-day boundary", () => {
	const result = getDashboardDeadlineGroups(tasks, now);

	// Verify incomplete overdue tasks.
	assert.deepEqual(
		result.overdue.map(({ task }) => task.id),
		["1"],
	);

	// Verify tasks due today.
	assert.deepEqual(
		result.today.map(({ task }) => task.id),
		["2"],
	);

	// Verify tasks within the next seven days.
	assert.deepEqual(
		result.upcoming.map(({ task }) => task.id),
		["4"],
	);
});

// Test 6: Verify deadline sorting without mutating input data.
test("sorts overdue tasks without mutating the original array", () => {
	const sample = [
		{
			id: "later",
			status: "TODO",
			dueDate: "2026-12-23",
		},
		{
			id: "earlier",
			status: "TODO",
			dueDate: "2026-12-19",
		},
	];

	const result = getDashboardDeadlineGroups(sample, now);

	// Verify earliest-deadline sorting.
	assert.deepEqual(
		result.overdue.map(({ task }) => task.id),
		["earlier", "later"],
	);

	// Verify that the original array is unchanged.
	assert.equal(sample[0].id, "later");
});

// Test 7: Preserve the clock reference within a greeting period.
test("reuses the dashboard clock snapshot within a greeting period", () => {
	const initial = syncDashboardClock(null, new Date(2026, 11, 24, 9));

	let snapshot = initial;

	// Simulate every minute within the same hour.
	for (let minute = 1; minute < 60; minute++) {
		snapshot = syncDashboardClock(
			snapshot,
			new Date(2026, 11, 24, 9, minute),
		);

		// Verify that unnecessary clock updates are skipped.
		assert.equal(snapshot, initial);
	}
});

// Test 8: Refresh the clock at greeting boundaries.
test("refreshes the dashboard clock at greeting boundaries", () => {
	const morning = syncDashboardClock(null, new Date(2026, 11, 24, 11, 59));

	const afternoon = syncDashboardClock(morning, new Date(2026, 11, 24, 12));

	const evening = syncDashboardClock(afternoon, new Date(2026, 11, 24, 18));

	// Verify that greeting changes create new snapshots.
	assert.notEqual(afternoon, morning);

	assert.notEqual(evening, afternoon);

	// Verify the greeting values.
	assert.equal(getDashboardGreeting(afternoon.now), "Good afternoon");

	assert.equal(getDashboardGreeting(evening.now), "Good evening");
});

// Test 9: Refresh the clock across local calendar days.
test("refreshes the dashboard clock across local calendar days", () => {
	const previous = syncDashboardClock(null, new Date(2026, 11, 31, 9));

	const next = syncDashboardClock(previous, new Date(2027, 0, 1, 9));

	// Verify that a calendar change creates a new snapshot.
	assert.notEqual(next, previous);

	// Verify the new calendar year.
	assert.equal(next.now.getFullYear(), 2027);

	// Verify that the greeting can remain unchanged.
	assert.equal(
		getDashboardGreeting(next.now),
		getDashboardGreeting(previous.now),
	);
});

// Test 10: Update deadline statistics after midnight.
test("updates deadline statistics after midnight", () => {
	const sample = [
		{
			status: "TODO",
			dueDate: "2026-12-24",
		},
	];

	const before = syncDashboardClock(null, new Date(2026, 11, 24, 23, 59));

	const after = syncDashboardClock(before, new Date(2026, 11, 25, 0, 0));

	// Verify the due-today state before midnight.
	assert.equal(getDashboardTaskStats(sample, before.now).dueTodayTasks, 1);

	// Verify that the task becomes overdue after midnight.
	assert.equal(getDashboardTaskStats(sample, after.now).overdueTasks, 1);
});
