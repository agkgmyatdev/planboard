import assert from "node:assert/strict";
import { test } from "node:test";

import {
	getDeletionRetryDelayMs,
	isFirebaseUserNotFound,
} from "./account-deletion-policy.js";

// Confirm retry intervals increase and remain bounded.
test("backs off and caps retry delay", () => {
	assert.equal(getDeletionRetryDelayMs(1), 30_000);
	assert.equal(getDeletionRetryDelayMs(2), 60_000);
	assert.equal(getDeletionRetryDelayMs(3), 120_000);
	assert.equal(getDeletionRetryDelayMs(100), 3_600_000);
});

// Only a missing Firebase user is accepted as success.
test("recognizes only Firebase user-not-found", () => {
	assert.equal(
		isFirebaseUserNotFound({
			code: "auth/user-not-found",
		}),
		true,
	);

	assert.equal(
		isFirebaseUserNotFound({
			code: "app/invalid-credential",
		}),
		false,
	);

	assert.equal(isFirebaseUserNotFound(new Error("Network error")), false);

	assert.equal(isFirebaseUserNotFound(null), false);
});
