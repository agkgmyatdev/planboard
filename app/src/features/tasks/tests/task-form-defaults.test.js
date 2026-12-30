import test from "node:test";
import assert from "node:assert/strict";

import { TASK_FORM_DEFAULT, NO_PROJECT } from "../task-config.js";

import { getTaskFormValues, toTaskPayload } from "../task-utils.js";

// Use a fixed local date for deterministic tests.
const now = new Date(2026, 11, 28, 12);

// Test 1: Preserve normal task creation defaults.
test("preserves the regular task creation defaults", () => {
	const values = getTaskFormValues(null);

	assert.deepEqual(values, TASK_FORM_DEFAULT);

	assert.notStrictEqual(values, TASK_FORM_DEFAULT);

	assert.equal(values.dueDate, "");
});

// Test 2: Preselect the current local calendar date.
test("preselects today's date for planner tasks", () => {
	const values = getTaskFormValues(null, {
		defaultToToday: true,
		now,
	});

	assert.equal(values.dueDate, "2026-12-28");

	assert.equal(values.status, "TODO");

	assert.equal(values.priority, "MEDIUM");

	assert.equal(values.projectId, NO_PROJECT);

	assert.equal(TASK_FORM_DEFAULT.dueDate, "");
});

// Test 3: Preserve existing due dates when editing.
test("preserves the existing task deadline in edit mode", () => {
	const task = {
		title: "Design homepage",
		description: null,
		status: "IN_PROGRESS",
		priority: "HIGH",
		dueDate: "2026-12-30T00:00:00.000Z",
		projectId: null,
	};

	const values = getTaskFormValues(task, {
		defaultToToday: true,
		now,
	});

	assert.equal(values.dueDate, "2026-12-30");

	assert.equal(values.status, "IN_PROGRESS");

	assert.equal(values.priority, "HIGH");

	assert.equal(values.projectId, NO_PROJECT);
});

// Test 4: Preserve tasks without a due date.
test("preserves an empty deadline when editing an undated task", () => {
	const task = {
		title: "Personal task",
		description: null,
		status: "TODO",
		priority: "LOW",
		dueDate: null,
		projectId: null,
	};

	const values = getTaskFormValues(task, {
		defaultToToday: true,
		now,
	});

	assert.equal(values.dueDate, "");
});

// Test 5: Handle local calendar year boundaries.
test("uses the correct local date across midnight", () => {
	const before = getTaskFormValues(null, {
		defaultToToday: true,
		now: new Date(2026, 11, 31, 23, 59),
	});

	const after = getTaskFormValues(null, {
		defaultToToday: true,
		now: new Date(2027, 0, 1, 0, 0),
	});

	assert.equal(before.dueDate, "2026-12-31");

	assert.equal(after.dueDate, "2027-01-01");
});

// Test 6: Include the selected date in the API payload.
test("includes today's date in the task creation payload", () => {
	const values = getTaskFormValues(null, {
		defaultToToday: true,
		now,
	});

	const payload = toTaskPayload({
		...values,
		title: "Review daily tasks",
	});

	assert.equal(payload.title, "Review daily tasks");

	assert.equal(payload.dueDate, "2026-12-28");

	assert.equal(payload.projectId, null);
});
