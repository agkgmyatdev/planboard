import assert from "node:assert/strict";
import { test } from "node:test";

import { createProjectSchema, updateProjectSchema } from "./project.js";

import {
	createTaskSchema,
	updateTaskSchema,
	listTasksQuerySchema,
} from "./task.js";

import { updateProfileSchema } from "./user.js";
import { idParamSchema } from "./common.js";

// Verify valid project input and normalization.
test("accepts and normalizes valid project input", () => {
	const project = createProjectSchema.parse({
		name: "  Website Development  ",
		description: null,
		color: "#6366f1",
	});

	assert.deepEqual(project, {
		name: "Website Development",
		description: null,
		color: "#6366f1",
	});
});

// Reject invalid project fields.
test("rejects invalid project input", () => {
	const cases = [
		{},
		{ name: "" },
		{ name: "   " },
		{ name: "a".repeat(81) },
		{ name: 123 },
		{ name: "Project", description: "a".repeat(501) },
		{ name: "Project", color: "red" },
		{ name: "Project", color: "#123" },
	];

	for (const input of cases) {
		assert.equal(createProjectSchema.safeParse(input).success, false);
	}
});

// Require at least one supported update field.
test("rejects empty resource updates", () => {
	assert.equal(updateProjectSchema.safeParse({}).success, false);

	assert.equal(updateTaskSchema.safeParse({}).success, false);

	assert.equal(
		updateProjectSchema.safeParse({
			userId: "unauthorized-owner",
		}).success,
		false,
	);

	assert.equal(
		updateTaskSchema.safeParse({
			userId: "unauthorized-owner",
		}).success,
		false,
	);
});

// Verify valid task due dates.
test("accepts valid task dates and timestamps", () => {
	const dates = [
		"2026-12-31",
		"2024-02-29",
		"2026-12-31T12:30:00.000Z",
		"2026-12-31T12:30:00+06:30",
	];

	for (const dueDate of dates) {
		const task = createTaskSchema.parse({
			title: "Test task",
			dueDate,
		});

		assert.ok(task.dueDate instanceof Date);

		assert.equal(
			task.dueDate.toISOString(),
			new Date(dueDate).toISOString(),
		);
	}
});

// Reject malformed dates and unexpected input types.
test("rejects invalid task due dates", () => {
	const dates = [
		true,
		false,
		0,
		123456,
		[],
		["2026-12-31"],
		{},
		"",
		"tomorrow",
		"2026-02-30",
		"2026-13-01",
		"2026-04-31",
		"2025-02-29",
	];

	for (const dueDate of dates) {
		assert.equal(
			createTaskSchema.safeParse({
				title: "Test task",
				dueDate,
			}).success,
			false,
		);

		assert.equal(
			updateTaskSchema.safeParse({
				dueDate,
			}).success,
			false,
		);
	}
});

// Allow clearing optional task fields.
test("accepts nullable task fields", () => {
	const task = updateTaskSchema.parse({
		description: null,
		projectId: null,
		dueDate: null,
	});

	assert.deepEqual(task, {
		description: null,
		projectId: null,
		dueDate: null,
	});
});

// Reject invalid task fields.
test("rejects invalid task input", () => {
	const cases = [
		{},
		{ title: "" },
		{ title: "   " },
		{ title: "a".repeat(121) },
		{ title: "Task", description: "a".repeat(1001) },
		{ title: "Task", status: "INVALID" },
		{ title: "Task", priority: "URGENT" },
		{ title: "Task", projectId: "invalid-id" },
	];

	for (const input of cases) {
		assert.equal(createTaskSchema.safeParse(input).success, false);
	}
});

// Verify task filtering parameters.
test("validates task query parameters", () => {
	assert.equal(
		listTasksQuerySchema.safeParse({
			status: "DONE",
			priority: "HIGH",
		}).success,
		true,
	);

	for (const query of [
		{ status: "INVALID" },
		{ priority: "INVALID" },
		{ projectId: "invalid-id" },
		{ status: ["TODO", "DONE"] },
		{ status: { value: "DONE" } },
	]) {
		assert.equal(listTasksQuerySchema.safeParse(query).success, false);
	}
});

// Verify UUID resource identifiers.
test("validates resource identifiers", () => {
	assert.equal(
		idParamSchema.safeParse({
			id: "00000000-0000-4000-8000-000000000001",
		}).success,
		true,
	);

	for (const id of ["", "123", "invalid-id"]) {
		assert.equal(idParamSchema.safeParse({ id }).success, false);
	}
});

// Protect user profile validation.
test("validates supported profile fields", () => {
	assert.deepEqual(
		updateProfileSchema.parse({
			name: "  Test User  ",
		}),
		{
			name: "Test User",
		},
	);

	for (const input of [
		{},
		{ name: "" },
		{ name: "a".repeat(51) },
		{ name: "User", email: "user@example.invalid" },
		{ name: "User", role: "admin" },
		{ name: "User", firebaseUid: "another-user" },
	]) {
		assert.equal(updateProfileSchema.safeParse(input).success, false);
	}
});
