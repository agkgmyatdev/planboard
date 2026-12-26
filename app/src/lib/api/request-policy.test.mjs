import assert from "node:assert/strict";
import { test } from "node:test";

import {
	resolveApiRequestUrl,
	canRetryUnauthorized,
	createApiRequestConfig,
} from "./request-policy.js";

const apiUrl = "https://api.example.invalid";

// Test valid API destinations.
test("accepts API paths and encoded query values", () => {
	assert.equal(
		resolveApiRequestUrl(apiUrl, "/api/projects?search=hello%20world"),
		`${apiUrl}/api/projects?search=hello%20world`,
	);

	assert.equal(
		resolveApiRequestUrl("http://localhost:4000", "/api/tasks/123"),
		"http://localhost:4000/api/tasks/123",
	);
});

// Test unauthorized API destinations.
test("rejects external and non-API destinations", () => {
	for (const path of [
		"https://other.example.invalid/api/projects",
		"//other.example.invalid/api/projects",
		"@other.example.invalid/api/projects",
		"/api/../private",
		"/api/%2e%2e/private",
		"/api\\projects",
		"/api/tasks#fragment",
		"/health",
	]) {
		assert.throws(() => resolveApiRequestUrl(apiUrl, path), {
			status: 400,
		});
	}
});

// Test unauthorized retry restrictions.
test("only permits unauthorized retries for reads", () => {
	for (const method of [undefined, "GET", "get", "HEAD"]) {
		assert.equal(canRetryUnauthorized({ method }), true);

		assert.equal(
			canRetryUnauthorized({
				method,
				retryUnauthorized: false,
			}),
			false,
		);
	}

	for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
		assert.equal(
			canRetryUnauthorized({
				method,
				retryUnauthorized: true,
			}),
			false,
		);
	}
});

// Test authenticated transport configuration.
test("builds a private authenticated request", () => {
	const controller = new AbortController();

	const { url, init } = createApiRequestConfig(
		apiUrl,
		"/api/projects",
		{
			method: "POST",
			body: { name: "Test" },
			signal: controller.signal,
		},
		"test-token",
	);

	assert.equal(url, `${apiUrl}/api/projects`);

	assert.equal(init.credentials, "omit");
	assert.equal(init.cache, "no-store");
	assert.equal(init.redirect, "error");

	assert.equal(init.headers.Authorization, "Bearer test-token");

	assert.equal(init.headers["Content-Type"], "application/json");

	assert.equal(init.method, "POST");
	assert.equal(init.body, '{"name":"Test"}');
	assert.equal(init.signal, controller.signal);
});

// Test missing authentication tokens.
test("rejects missing tokens", () => {
	for (const token of [undefined, null, "", " "]) {
		assert.throws(
			() => createApiRequestConfig(apiUrl, "/api/projects", {}, token),
			{ status: 401 },
		);
	}
});

// Test request cancellation.
test("preserves the reason for cancellation before sending", () => {
	const controller = new AbortController();

	const reason = new Error("Cancelled");

	controller.abort(reason);

	assert.throws(
		() =>
			createApiRequestConfig(
				apiUrl,
				"/api/projects",
				{ signal: controller.signal },
				"test-token",
			),
		(error) => error === reason,
	);
});
