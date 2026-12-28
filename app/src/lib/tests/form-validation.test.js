import assert from "node:assert/strict";
import { test } from "node:test";

import { projectFormSchema } from "../../features/projects/project-config.js";

import {
	taskFormSchema,
	TASK_FORM_DEFAULT,
} from "../../features/tasks/task-config.js";

// Define valid project form values.
const project = {
	name: "PlanBoard",
	description: "",
	color: "#6366f1",
};

// Define valid task form values.
const task = {
	...TASK_FORM_DEFAULT,
	title: "Review",
};

// Verify project validation boundaries.
test("validates project form boundaries", () => {
	assert.equal(projectFormSchema.safeParse(project).success, true);

	for (const change of [
		{ name: " " },
		{ name: "a".repeat(81) },
		{ description: "a".repeat(501) },
		{ color: "red" },
	]) {
		assert.equal(
			projectFormSchema.safeParse({
				...project,
				...change,
			}).success,
			false,
		);
	}
});

// Verify task validation boundaries and identifiers.
test("validates task form boundaries and identifiers", () => {
	assert.equal(taskFormSchema.safeParse(task).success, true);

	for (const change of [
		{ title: " " },
		{ title: "a".repeat(121) },
		{ description: "a".repeat(1001) },
		{ status: "UNKNOWN" },
		{ priority: "UNKNOWN" },
		{ dueDate: "2026-02-30" },
		{ projectId: "invalid" },
	]) {
		assert.equal(
			taskFormSchema.safeParse({
				...task,
				...change,
			}).success,
			false,
		);
	}
});

// Preserve user-provided plain text.
test("preserves user-provided plain text without HTML transformation", () => {
	const description = "မြန်မာစာ <example> & notes";

	assert.equal(
		projectFormSchema.parse({
			...project,
			description,
		}).description,
		description,
	);

	assert.equal(
		taskFormSchema.parse({
			...task,
			description,
		}).description,
		description,
	);
});
