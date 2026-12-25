import assert from "node:assert/strict";

import { test } from "node:test";

import { onlineManager } from "@tanstack/react-query";

import {
	createApiError,
	isApiError,
	normalizeFetchError,
} from "./api-error.js";

import { queryClient } from "../query-client.js";

// Retrieve the application's actual query settings.
const defaults = queryClient.getDefaultOptions();

const retry = defaults.queries.retry;

// Test safe network error normalization.
test("normalizes fetch failures without leaking their messages", () => {
	const error = normalizeFetchError(new TypeError("private-test-marker"));

	assert.equal(isApiError(error), true);

	assert.equal(error.status, 0);

	assert.doesNotMatch(error.message, /private-test-marker/);

	assert.match(error.message, /could not be confirmed/);
});

// Test cancellation and unexpected errors.
test("preserves cancellation and unexpected errors", () => {
	const controller = new AbortController();

	const reason = new TypeError("cancelled");

	controller.abort(reason);

	assert.equal(normalizeFetchError(reason, controller.signal), reason);

	const abortError = new DOMException("Cancelled", "AbortError");

	assert.equal(normalizeFetchError(abortError), abortError);

	const unexpected = new Error("Unexpected");

	assert.equal(normalizeFetchError(unexpected), unexpected);
});

// Test the maximum retry count.
test("retries transient read failures only once while online", () => {
	onlineManager.setOnline(true);

	for (const status of [0, 502, 503, 504]) {
		const error = createApiError(status, "Test");

		assert.equal(retry(0, error), true);

		assert.equal(retry(1, error), false);
	}
});

// Test errors that must not be retried.
test("does not retry permanent failures or untrusted errors", () => {
	onlineManager.setOnline(true);

	for (const status of [400, 401, 403, 404, 409, 429, 500]) {
		assert.equal(retry(0, createApiError(status, "Test")), false);
	}

	assert.equal(retry(0, { status: 503 }), false);
});

// Test offline and mutation retry policies.
test("does not retry while offline or replay writes", () => {
	try {
		onlineManager.setOnline(false);

		assert.equal(retry(0, createApiError(0, "Test")), false);

		assert.equal(defaults.mutations.retry, false);

		assert.equal(defaults.mutations.networkMode, "always");

		assert.equal(defaults.queries.refetchOnReconnect, true);
	} finally {
		// Restore the original test environment state.
		onlineManager.setOnline(true);
	}
});
