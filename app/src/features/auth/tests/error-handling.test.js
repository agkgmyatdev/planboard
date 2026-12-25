import assert from "node:assert/strict";
import { test } from "node:test";
import { FirebaseError } from "firebase/app";

import {
	createApiError,
	isApiError,
	getApiErrorMessage,
} from "../../../lib/api/api-error.js";

import { readBody, toApiError } from "../../../lib/api/response.js";

import { applyApiError, applyAuthError } from "../auth-errors.js";

// Test 1: Reject forged application errors.
test("rejects errors with forged application error properties", () => {
	const error = Object.assign(new Error("private-test-marker"), {
		status: 400,
		fieldErrors: {},
	});

	assert.equal(isApiError(error), false);

	assert.equal(
		getApiErrorMessage(error),
		"Something went wrong. Please try again.",
	);
});

// Test 2: Hide untrusted server messages.
test("hides untrusted server messages and server field errors", async () => {
	const error = await toApiError(
		Response.json(
			{
				message: "private-test-marker",
				errors: {
					name: ["private-test-marker"],
				},
			},
			{ status: 500 },
		),
	);

	assert.equal(error.status, 500);

	assert.equal(error.message, "Something went wrong. Please try again.");

	assert.deepEqual(error.fieldErrors, {});
});

// Test 3: Reject unsupported validation fields.
test("sanitizes validation messages and rejects unexpected fields", async () => {
	const error = await toApiError(
		Response.json(
			JSON.parse(
				'{"message":"Validation failed","errors":{"name":["private-test-marker"],"unknown":["bad"],"__proto__":["bad"],"title":123}}',
			),
			{ status: 400 },
		),
	);

	assert.equal(error.message, "Validation failed");

	assert.deepEqual(error.fieldErrors, {
		name: ["Enter a valid name."],
	});
});

// Test 4: Preserve approved service error messages.
test("preserves known service messages only for the expected status", async () => {
	const body = {
		message: "Account deletion is temporarily unavailable",
	};

	const approved = await toApiError(Response.json(body, { status: 503 }));

	assert.equal(approved.message, body.message);

	const unexpected = await toApiError(Response.json(body, { status: 500 }));

	assert.notEqual(unexpected.message, body.message);
});

// Test 5: Handle malformed error responses.
test("handles null and non-JSON error responses", async () => {
	const responses = [
		Response.json(null, { status: 400 }),

		new Response("private-test-marker", {
			status: 400,
		}),
	];

	for (const response of responses) {
		const error = await toApiError(response);

		assert.equal(error.message, "Please check your input and try again.");
	}
});

// Test 6: Hide JSON parser exceptions.
test("masks malformed successful response content", async () => {
	await assert.rejects(
		readBody(new Response("private-test-marker")),

		(error) =>
			isApiError(error) &&
			error.status === 502 &&
			error.message === "Invalid server response. Please try again.",
	);

	assert.equal(
		await readBody(
			new Response(null, {
				status: 204,
			}),
		),
		undefined,
	);
});

// Test 7: Restrict errors to registered form fields.
test("only maps errors to registered form fields", () => {
	const calls = [];

	applyApiError(
		createApiError(400, "Validation failed", {
			name: ["Enter a valid name."],
			title: ["Invalid title."],
		}),

		(...args) => calls.push(args),

		["name"],
	);

	assert.deepEqual(calls, [
		[
			"name",
			{
				type: "server",
				message: "Enter a valid name.",
			},
		],
	]);
});

// Test 8: Preserve a form-level fallback error.
test("falls back to a root error for unsupported fields", () => {
	const calls = [];

	applyApiError(
		createApiError(400, "Validation failed", {
			title: ["Invalid title."],
		}),

		(...args) => calls.push(args),

		["name"],
	);

	assert.deepEqual(calls, [
		[
			"root",
			{
				type: "server",
				message: "Validation failed",
			},
		],
	]);
});

// Test 9: Hide raw Firebase error information.
test("maps Firebase errors without exposing raw messages", () => {
	const calls = [];

	applyAuthError(
		new FirebaseError("auth/weak-password", "private-test-marker"),

		(...args) => calls.push(args),

		["newPassword"],
	);

	assert.deepEqual(calls, [
		[
			"newPassword",
			{
				type: "server",
				message: "Please choose a stronger password.",
			},
		],
	]);
});
