import assert from "node:assert/strict";
import { test } from "node:test";

import { assertRecentAuthentication } from "./recent-auth.js";

// Use a fixed timestamp for deterministic tests
const NOW = 1_800_000_000;

// Accept a recently authenticated user
test("accepts recent authentication", () => {
	assert.doesNotThrow(() => assertRecentAuthentication(NOW - 60, NOW));
});

// Accept authentication at the exact time boundary
test("accepts the five minute boundary", () => {
	assert.doesNotThrow(() => assertRecentAuthentication(NOW - 300, NOW));
});

// Reject an authentication session older than five minutes
test("rejects expired authentication", () => {
	assert.throws(() => assertRecentAuthentication(NOW - 301, NOW), {
		status: 403,
	});
});

// Reject authentication timestamps in the future
test("rejects a future authentication time", () => {
	assert.throws(() => assertRecentAuthentication(NOW + 1, NOW), {
		status: 403,
	});
});

// Reject malformed authentication timestamps
test("rejects invalid authentication times", () => {
	for (const value of [NaN, Infinity, 0, -1, NOW - 0.5]) {
		assert.throws(() => assertRecentAuthentication(value, NOW), {
			status: 403,
		});
	}
});
