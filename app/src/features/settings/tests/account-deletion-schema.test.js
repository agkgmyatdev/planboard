import assert from "node:assert/strict";
import { test } from "node:test";

import { deleteAccountSchema } from "../account-deletion-schema.js";

// Use valid password-provider values as a baseline.
const values = {
	confirmation: "DELETE",
	method: "password",
	currentPassword: "test-password",
};

// Test 1: Accept valid password confirmation.
test("accepts valid password confirmation", () => {
	const result = deleteAccountSchema.safeParse(values);

	assert.equal(result.success, true);
});

// Test 2: Reject incorrect confirmation text.
test("rejects incorrect confirmation", () => {
	const result = deleteAccountSchema.safeParse({
		...values,

		confirmation: "delete",
	});

	assert.equal(result.success, false);
});

// Test 3: Require a password for password-based accounts.
test("requires a current password for password users", () => {
	const result = deleteAccountSchema.safeParse({
		...values,

		currentPassword: "",
	});

	assert.equal(result.success, false);
});

// Test 4: Allow Google verification without a password.
test("allows Google verification without a password", () => {
	const result = deleteAccountSchema.safeParse({
		...values,

		method: "google.com",

		currentPassword: "",
	});

	assert.equal(result.success, true);
});

// Test 5: Reject unsupported authentication providers.
test("rejects unsupported sign-in methods", () => {
	const result = deleteAccountSchema.safeParse({
		...values,

		method: "unknown",
	});

	assert.equal(result.success, false);
});
