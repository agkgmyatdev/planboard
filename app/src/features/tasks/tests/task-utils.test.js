import test from "node:test";
import assert from "node:assert/strict";

import { TASK_FILTER_DEFAULTS } from "../task-config.js";

import {
	filterTasks,
	getProjectTaskStats,
	getTaskDueDateInfo,
	getVisibleTaskGroups,
	groupTasksByProject,
	syncTaskDay,
} from "../task-utils.js";

// Verify stable date references within a single day.
test("preserves the task day snapshot within the same day", () => {
	const morning = syncTaskDay(null, new Date(2026, 11, 25, 8));

	const evening = syncTaskDay(morning, new Date(2026, 11, 25, 20));

	assert.strictEqual(evening, morning);
});

// Verify that deadline labels and filters update after midnight.
test("updates deadline labels and filters after midnight", () => {
	const before = syncTaskDay(null, new Date(2026, 11, 25, 23, 59));

	const after = syncTaskDay(before, new Date(2026, 11, 26, 0, 0));

	const task = {
		id: "1",
		title: "Ship",
		status: "TODO",
		dueDate: "2026-12-25",
	};

	const filters = {
		...TASK_FILTER_DEFAULTS,
		dueDate: "today",
	};

	assert.notStrictEqual(after, before);

	assert.equal(getTaskDueDateInfo(task, before.now).type, "today");

	assert.equal(getTaskDueDateInfo(task, after.now).type, "overdue");

	assert.deepEqual(filterTasks([task], filters, before.now), [task]);

	assert.deepEqual(filterTasks([task], filters, after.now), []);

	assert.deepEqual(
		filterTasks([task], { ...filters, dueDate: "overdue" }, after.now),
		[task],
	);
});

// Preserve full project statistics while filtering and sorting.
test("sorts matching tasks without changing full group progress", () => {
	const tasks = [
		{
			id: "1",
			title: "Zebra",
			projectId: "p",
			status: "TODO",
		},
		{
			id: "2",
			title: "Alpha",
			projectId: "p",
			status: "TODO",
		},
		{
			id: "3",
			title: "Done",
			projectId: "p",
			status: "DONE",
		},
		{
			id: "4",
			title: "Hidden",
			projectId: "q",
			status: "TODO",
		},
	];

	const groups = groupTasksByProject(tasks, [
		{ id: "p", name: "Frontend" },
		{ id: "q", name: "Backend" },
	]);

	const result = getVisibleTaskGroups(groups, tasks.slice(0, 2), "title");

	assert.equal(result.length, 1);

	assert.deepEqual(
		result[0].visibleTasks.map((task) => task.id),
		["2", "1"],
	);

	assert.strictEqual(result[0].group, groups[0]);

	assert.deepEqual(
		groups[0].tasks.map((task) => task.id),
		["1", "2", "3"],
	);

	assert.equal(getProjectTaskStats(result[0].group.tasks).percentage, 33);
});

// Preserve fallback groups when project information is missing.
test("preserves unavailable and unassigned project groups", () => {
	const tasks = [
		{
			id: "1",
			title: "Unassigned",
			projectId: null,
		},
		{
			id: "2",
			title: "Unavailable",
			projectId: "missing",
		},
	];

	const groups = groupTasksByProject(tasks, []);

	const result = getVisibleTaskGroups(groups, tasks, "title");

	assert.deepEqual(
		result.map(({ group }) => group.name),
		["Project Unavailable", "No project"],
	);

	assert.deepEqual(getVisibleTaskGroups(groups, [], "title"), []);
});
