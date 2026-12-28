import assert from "node:assert/strict";
import { test } from "node:test";

import { QueryClient } from "@tanstack/react-query";

import { clearPreviousSessionQueries, sessionKey } from "../session-cache.js";

// Create verified Firebase user fixtures.
const userA = {
	uid: "uid-a",
	emailVerified: true,
};

const userB = {
	uid: "uid-b",
	emailVerified: true,
};

// Test 1: Keep profile keys separate for each identity.
test("scopes profile keys to a single identity", () => {
	assert.notDeepEqual(sessionKey(userA), sessionKey(userB));

	assert.deepEqual(sessionKey(null), ["session", null, null]);
});

// Test 2: Remove previous account data.
test("removes old profiles and resource caches after an account change", () => {
	const client = new QueryClient();

	client.setQueryData(sessionKey(userA), {
		id: "a",
	});

	client.setQueryData(sessionKey(userB), {
		id: "b",
	});

	client.setQueryData(["projects"], [{ id: "a-project" }]);

	client.setQueryData(["tasks", "list"], [{ id: "a-task" }]);

	// Simulate switching to User B.
	clearPreviousSessionQueries(client, sessionKey(userB));

	// Previous account data must be removed.
	assert.equal(client.getQueryData(sessionKey(userA)), undefined);

	assert.equal(client.getQueryData(["projects"]), undefined);

	assert.equal(client.getQueryData(["tasks", "list"]), undefined);

	// Preserve the incoming identity's profile.
	assert.deepEqual(client.getQueryData(sessionKey(userB)), { id: "b" });

	client.clear();
});

// Test 3: Remove private query data when signing out.
test("removes private queries when signing out", () => {
	const client = new QueryClient();

	client.setQueryData(sessionKey(userA), {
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
	clearPreviousSessionQueries(client, sessionKey(userB));

	await rejection;

	assert.equal(aborted, true);

	assert.equal(client.getQueryData(["projects"]), undefined);

	client.clear();
});

// Test 5: Separate user instances even if their account UID is identical.
test("isolates profile keys for different instances of the same UID", () => {
	const replacement = { ...userA };

	// Preserve a stable key for the same user instance.
	assert.deepEqual(sessionKey(userA), sessionKey(userA));

	// Different user instances must have separate keys.
	assert.notDeepEqual(sessionKey(userA), sessionKey(replacement));

	// Unverified accounts must not receive a private profile key.
	assert.deepEqual(
		sessionKey({
			...userA,
			emailVerified: false,
		}),
		["session", null, null],
	);
});

// Test 6: Keep only the incoming user instance's profile.
test("removes previous profile data for the same UID", (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	const replacement = { ...userA };

	const oldKey = sessionKey(userA);

	const newKey = sessionKey(replacement);

	client.setQueryData(oldKey, {
		id: "old-profile",
	});

	client.setQueryData(newKey, {
		id: "fresh-profile",
	});

	client.setQueryData(["projects", userA.uid, "list"], []);

	client.setQueryData(["tasks", userA.uid, "list"], []);

	// Preserve only the incoming profile.
	clearPreviousSessionQueries(client, newKey);

	assert.equal(client.getQueryData(oldKey), undefined);

	assert.deepEqual(client.getQueryData(newKey), { id: "fresh-profile" });

	assert.equal(client.getQueryCache().getAll().length, 1);
});

// Test 7: Keep a valid login prefetch that starts before the observer.
test("preserves the incoming instance's pending profile request", async (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	const replacement = { ...userA };

	const key = sessionKey(replacement);

	const { promise, resolve } = Promise.withResolvers();

	const pending = client.fetchQuery({
		queryKey: key,

		queryFn: () => promise,
	});

	clearPreviousSessionQueries(client, key);

	resolve({
		id: "fresh-profile",
	});

	assert.deepEqual(await pending, { id: "fresh-profile" });

	assert.deepEqual(client.getQueryData(key), { id: "fresh-profile" });
});

// Test 8: A late result must not repopulate a removed profile.
test("discards a late profile response from a removed instance", async (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	const oldKey = sessionKey(userA);

	const newKey = sessionKey({ ...userA });

	const { promise, resolve } = Promise.withResolvers();

	const pending = client.fetchQuery({
		queryKey: oldKey,

		queryFn: () => promise,
	});

	const rejected = assert.rejects(pending);

	// Remove the obsolete profile query.
	clearPreviousSessionQueries(client, newKey);

	client.setQueryData(newKey, {
		id: "fresh-profile",
	});

	// Simulate a late response from the previous session.
	resolve({
		id: "old-profile",
	});

	await rejected;

	await Promise.resolve();

	assert.equal(client.getQueryData(oldKey), undefined);

	assert.deepEqual(client.getQueryData(newKey), { id: "fresh-profile" });
});
