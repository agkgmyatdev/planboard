import assert from "node:assert/strict";
import { test } from "node:test";

import {
	getProjectTaskStats,
	getProjectStatsById,
} from "../project-statistics.js";

import { getDashboardProjectProgress } from "../../features/dashboard/dashboard-utils.js";

const projects = Object.freeze([
	Object.freeze({
		id: "p1",
		createdAt: "2026-12-01",
	}),

	Object.freeze({
		id: "p2",
		createdAt: "2026-12-02",
	}),
]);

const tasks = Object.freeze([
	Object.freeze({
		projectId: "p1",
		status: "DONE",
	}),

	Object.freeze({
		projectId: "p1",
		status: "IN_PROGRESS",
	}),

	Object.freeze({
		projectId: "p1",
		status: "DONE",
	}),

	Object.freeze({
		projectId: null,
		status: "DONE",
	}),

	Object.freeze({
		projectId: "missing",
		status: "TODO",
	}),
]);

// Test 1: Verify consistent statistics across features.
test("shares identical completion statistics across features", () => {
	const group = getProjectTaskStats(
		tasks.filter((task) => task.projectId === "p1"),
	);

	const byProject = getProjectStatsById(projects, tasks);

	const dashboard = getDashboardProjectProgress(projects, tasks);

	assert.deepEqual(group, {
		totalTasks: 3,
		completedTasks: 2,
		remainingTasks: 1,
		percentage: 66,
	});

	assert.deepEqual(byProject.get("p1"), {
		...group,
		hasInProgressTasks: true,
	});

	assert.deepEqual(dashboard[1].stats, group);

	assert.equal(dashboard[1].project.id, "p1");

	assert.equal(byProject.has(null), false);

	assert.equal(byProject.has("missing"), false);
});

// Test 2: Preserve unavailable and empty task states.
test("distinguishes unavailable tasks from an empty collection", () => {
	assert.equal(getProjectStatsById(projects, undefined).size, 0);

	assert.deepEqual(getDashboardProjectProgress(projects, undefined), []);

	assert.deepEqual(getProjectStatsById(projects, []).get("p1"), {
		totalTasks: 0,
		completedTasks: 0,
		remainingTasks: 0,
		percentage: 0,
		hasInProgressTasks: false,
	});

	assert.equal(getProjectTaskStats([]).percentage, 0);
});

// Test 3: Verify completed and incomplete statistics.
test("reports full completion only when every task is done", () => {
	const completed = [
		{
			projectId: "p1",
			status: "DONE",
		},
	];

	assert.deepEqual(getProjectTaskStats(completed), {
		totalTasks: 1,
		completedTasks: 1,
		remainingTasks: 0,
		percentage: 100,
	});

	assert.equal(
		getProjectStatsById(projects, completed).get("p1").hasInProgressTasks,
		false,
	);

	assert.equal(getProjectTaskStats([{ status: "TODO" }]).percentage, 0);
});

// Test 4: Prevent shared mutable statistics.
test("keeps project statistics independent across recalculations", () => {
	const before = getProjectStatsById(projects, tasks);

	const after = getProjectStatsById(projects, [
		...tasks,

		{
			projectId: "p2",
			status: "DONE",
		},
	]);

	assert.equal(before.get("p2").totalTasks, 0);

	assert.equal(after.get("p2").percentage, 100);

	assert.notStrictEqual(before.get("p1"), after.get("p1"));

	assert.deepEqual(before.get("p1"), after.get("p1"));
});
