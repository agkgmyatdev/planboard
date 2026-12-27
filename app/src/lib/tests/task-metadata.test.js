import assert from "node:assert/strict";
import { test } from "node:test";

import {
	TASK_STATUSES,
	TASK_PRIORITIES,
	STATUS_OPTIONS,
	PRIORITY_OPTIONS,
	STATUS_STYLES,
	PRIORITY_STYLES,
	PRIORITY_ORDER,
	TASK_STATUS_CHART_CONFIG,
} from "../task-metadata.js";

import {
	TASK_FORM_DEFAULT,
	taskFormSchema,
} from "../../features/tasks/task-config.js";

import { sortTasks } from "../../features/tasks/task-utils.js";

// Test 1: Preserve enum values and select options.
test("preserves task enum values and option order", () => {
	assert.deepEqual(TASK_STATUSES, ["TODO", "IN_PROGRESS", "DONE"]);

	assert.deepEqual(TASK_PRIORITIES, ["LOW", "MEDIUM", "HIGH"]);

	assert.deepEqual(STATUS_OPTIONS, [
		{ value: "TODO", label: "Todo" },
		{ value: "IN_PROGRESS", label: "In Progress" },
		{ value: "DONE", label: "Done" },
	]);

	assert.deepEqual(PRIORITY_OPTIONS, [
		{ value: "LOW", label: "Low" },
		{ value: "MEDIUM", label: "Medium" },
		{ value: "HIGH", label: "High" },
	]);
});

// Test 2: Preserve badge styles and chart colors.
test("preserves badge styles and matching chart colors", () => {
	assert.deepEqual(STATUS_STYLES, {
		TODO: "bg-task-todo/10 text-task-todo",
		IN_PROGRESS: "bg-task-in-progress/10 text-task-in-progress",
		DONE: "bg-task-done/10 text-task-done",
	});

	assert.deepEqual(PRIORITY_STYLES, {
		LOW: "bg-priority-low/10 text-priority-low",
		MEDIUM: "bg-task-in-progress/10 text-task-in-progress",
		HIGH: "bg-task-overdue/10 text-task-overdue",
	});

	assert.deepEqual(TASK_STATUS_CHART_CONFIG, {
		todo: {
			label: "Todo",
			color: "var(--task-todo)",
		},

		"in-progress": {
			label: "In Progress",
			color: "var(--task-in-progress)",
		},

		done: {
			label: "Done",
			color: "var(--task-done)",
		},
	});
});

// Test 3: Preserve priority sorting.
test("preserves priority sorting without modifying input", () => {
	assert.deepEqual(PRIORITY_ORDER, {
		HIGH: 3,
		MEDIUM: 2,
		LOW: 1,
	});

	const tasks = [
		{ priority: "LOW" },
		{ priority: "HIGH" },
		{ priority: "MEDIUM" },
	];

	assert.deepEqual(
		sortTasks(tasks, "priority").map(({ priority }) => priority),
		["HIGH", "MEDIUM", "LOW"],
	);

	assert.equal(tasks[0].priority, "LOW");
});

// Test 4: Keep form validation aligned with metadata.
test("keeps form validation aligned with task metadata", () => {
	const values = {
		...TASK_FORM_DEFAULT,
		title: "Example task",
	};

	assert.equal(values.status, "TODO");

	assert.equal(values.priority, "MEDIUM");

	for (const status of TASK_STATUSES) {
		for (const priority of TASK_PRIORITIES) {
			assert.equal(
				taskFormSchema.safeParse({
					...values,
					status,
					priority,
				}).success,
				true,
			);
		}
	}

	assert.equal(
		taskFormSchema.safeParse({
			...values,
			status: "UNKNOWN",
		}).success,
		false,
	);

	assert.equal(
		taskFormSchema.safeParse({
			...values,
			priority: "URGENT",
		}).success,
		false,
	);
});
