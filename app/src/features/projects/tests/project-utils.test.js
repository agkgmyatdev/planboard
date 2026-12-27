import assert from "node:assert/strict";

import { test } from "node:test";

import {
	getProjectStatsById,
	getProjectStatus,
	filterProjects,
	sortProjects,
} from "../project-utils.js";

// Define sample projects.
const projects = [
	{
		id: "p1",
		name: "Frontend",
	},
	{
		id: "p2",
		name: "Backend",
	},
	{
		id: "p3",
		name: "Design",
	},
];

// Define tasks with different assignment and completion states.
const tasks = [
	{
		id: "t1",
		projectId: "p1",
		status: "DONE",
	},
	{
		id: "t2",
		projectId: "p1",
		status: "IN_PROGRESS",
	},
	{
		id: "t3",
		projectId: "p1",
		status: "TODO",
	},
	{
		id: "t4",
		projectId: "p2",
		status: "DONE",
	},
	{
		id: "t5",
		projectId: null,
		status: "DONE",
	},
	{
		id: "t6",
		projectId: "missing",
		status: "TODO",
	},
];

// Test 1: Unavailable task data must not look like zero tasks.
test("preserves unknown project statistics", () => {
	const stats = getProjectStatsById(projects, undefined);

	assert.equal(stats.size, 0);

	assert.equal(getProjectStatus(stats.get("p1")), "unknown");
});

// Test 2: A successful empty result must initialize every project.
test("includes projects without tasks", () => {
	const stats = getProjectStatsById(projects, []);

	assert.equal(stats.size, 3);

	assert.deepEqual(stats.get("p3"), {
		totalTasks: 0,
		completedTasks: 0,
		remainingTasks: 0,
		percentage: 0,
		hasInProgressTasks: false,
	});

	assert.equal(getProjectStatus(stats.get("p3")), "empty");
});

// Test 3: Count only tasks assigned to known projects.
test("aggregates completion and active status by project", () => {
	const stats = getProjectStatsById(projects, tasks);

	assert.deepEqual(stats.get("p1"), {
		totalTasks: 3,
		completedTasks: 1,
		remainingTasks: 2,
		percentage: 33,
		hasInProgressTasks: true,
	});

	assert.equal(stats.get("p2").percentage, 100);

	assert.equal(getProjectStatus(stats.get("p2")), "completed");

	assert.equal(stats.has(null), false);

	assert.equal(stats.has("missing"), false);
});

// Test 4: Task mutations must produce fresh statistics.
test("recalculates when a task becomes done without mutating input", () => {
	const original = structuredClone(tasks);

	const before = getProjectStatsById(projects, tasks);

	const updated = tasks.map((task) =>
		task.id === "t2"
			? {
					...task,
					status: "DONE",
				}
			: task,
	);

	const after = getProjectStatsById(projects, updated);

	assert.equal(before.get("p1").completedTasks, 1);

	assert.equal(after.get("p1").completedTasks, 2);

	assert.equal(after.get("p1").percentage, 66);

	assert.equal(after.get("p1").hasInProgressTasks, false);

	assert.deepEqual(tasks, original);
});

// Test 5: Keep project filtering and sorting compatible.
test("supports status filtering and progress sorting", () => {
	const stats = getProjectStatsById(projects, tasks);

	const completed = filterProjects(
		projects,
		{
			search: "",
			status: "completed",
		},
		stats,
	);

	assert.deepEqual(
		completed.map((project) => project.id),
		["p2"],
	);

	const sorted = sortProjects(projects, "progress", stats);

	assert.deepEqual(
		sorted.map((project) => project.id),
		["p2", "p1", "p3"],
	);

	assert.equal(projects[0].id, "p1");
});
