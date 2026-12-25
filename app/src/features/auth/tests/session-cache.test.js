import assert from "node:assert/strict";
import { test } from "node:test";

import { QueryClient } from "@tanstack/react-query";

import { clearPreviousSessionQueries, sessionKey } from "../session-cache.js";

// Test 1: Keep profile keys separate for each identity.
test("scopes profile keys to a single identity", () => {
	assert.notDeepEqual(sessionKey("uid-a"), sessionKey("uid-b"));

	assert.deepEqual(sessionKey(null), ["session", null]);
});

// Test 2: Remove previous account data.
test("removes old profiles and resource caches after an account change", () => {
	const client = new QueryClient();

	client.setQueryData(sessionKey("uid-a"), {
		id: "a",
	});

	client.setQueryData(sessionKey("uid-b"), {
		id: "b",
	});

	client.setQueryData(["projects"], [{ id: "a-project" }]);

	client.setQueryData(["tasks", "list"], [{ id: "a-task" }]);

	// Simulate switching to User B.
	clearPreviousSessionQueries(client, "uid-b");

	// Previous account data must be removed.
	assert.equal(client.getQueryData(sessionKey("uid-a")), undefined);

	assert.equal(client.getQueryData(["projects"]), undefined);

	assert.equal(client.getQueryData(["tasks", "list"]), undefined);

	// Preserve the incoming identity's profile.
	assert.deepEqual(client.getQueryData(sessionKey("uid-b")), { id: "b" });

	client.clear();
});

// Test 3: Remove private query data when signing out.
test("removes private queries when signing out", () => {
	const client = new QueryClient();

	client.setQueryData(sessionKey("uid-a"), {
		id: "a",
	});

	client.setQueryData(["projects"], [{ id: "a-project" }]);

	// Simulate signing out.
	clearPreviousSessionQueries(client, null);

	assert.equal(client.getQueryCache().getAll().length, 0);

	client.clear();
});

// Test 4: Cancel pending queries from the previous identity.
test("cancels a pending query from the previous identity", async () => {
	const client = new QueryClient();

	let aborted = false;

	// Simulate an in-flight project request.
	const pending = client.fetchQuery({
		queryKey: ["projects"],

		queryFn: ({ signal }) =>
			new Promise((_resolve, reject) => {
				signal.addEventListener(
					"abort",
					() => {
						aborted = true;

						reject(new Error("Aborted"));
					},
					{ once: true },
				);
			}),
	});

	const rejection = assert.rejects(pending);

	// Simulate an account change during the request.
	clearPreviousSessionQueries(client, "uid-b");

	await rejection;

	assert.equal(aborted, true);

	assert.equal(client.getQueryData(["projects"]), undefined);

	client.clear();
});
