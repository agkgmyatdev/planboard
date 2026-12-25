import assert from "node:assert/strict";
import { test } from "node:test";

import {
	profileFormSchema,
	changePasswordSchema,
	setPasswordSchema,
	deleteAccountPasswordSchema,
	deleteAccountSchema,
} from "../settings-schemas.js";

// Use valid password-provider values as a baseline.
const values = {
	confirmation: "DELETE",
	method: "password",
	currentPassword: "test-password",
};

// Test 1: Accept valid deletion confirmation.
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

// Test 6: Validate only supported profile fields.
test("validates only supported profile fields", () => {
	assert.deepEqual(
		profileFormSchema.parse({
			name: "  PlanBoard User  ",
		}),
		{
			name: "PlanBoard User",
		},
	);

	assert.equal(
		profileFormSchema.safeParse({
			name: "User",
			role: "admin",
		}).success,
		false,
	);

	assert.equal(
		profileFormSchema.safeParse({
			name: " ",
		}).success,
		false,
	);

	assert.equal(
		profileFormSchema.safeParse({
			name: "a".repeat(51),
		}).success,
		false,
	);
});

// Test 7: Enforce password length boundaries.
test("enforces password length boundaries", () => {
	for (const length of [11, 12, 128, 129]) {
		const password = "a".repeat(length);

		const result = setPasswordSchema.safeParse({
			newPassword: password,
			confirmPassword: password,
		});

		assert.equal(result.success, length >= 12 && length <= 128);
	}
});

// Test 8: Preserve whitespace in passwords.
test("preserves whitespace in password fields", () => {
	const password = "  test-password  ";

	const result = setPasswordSchema.parse({
		newPassword: password,
		confirmPassword: password,
	});

	assert.equal(result.newPassword, password);

	assert.equal(
		deleteAccountPasswordSchema.parse({
			currentPassword: password,
		}).currentPassword,
		password,
	);
});

// Test 9: Reject reused or mismatched passwords.
test("rejects reused or mismatched passwords", () => {
	const password = "test-password";

	assert.equal(
		changePasswordSchema.safeParse({
			currentPassword: password,
			newPassword: password,
			confirmPassword: password,
		}).success,
		false,
	);

	assert.equal(
		changePasswordSchema.safeParse({
			currentPassword: "old-password",
			newPassword: password,
			confirmPassword: "different-password",
		}).success,
		false,
	);

	assert.equal(
		setPasswordSchema.safeParse({
			newPassword: password,
			confirmPassword: "different-password",
		}).success,
		false,
	);
});

// Test 10: Accept valid changes and reject empty deletion credentials.
test("accepts valid password changes and rejects empty deletion credentials", () => {
	assert.equal(
		changePasswordSchema.safeParse({
			currentPassword: "old-password",
			newPassword: "new-password",
			confirmPassword: "new-password",
		}).success,
		true,
	);

	assert.equal(
		deleteAccountPasswordSchema.safeParse({
			currentPassword: "",
		}).success,
		false,
	);
});
