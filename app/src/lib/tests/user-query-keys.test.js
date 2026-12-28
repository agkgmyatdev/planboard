import assert from "node:assert/strict";
import { test } from "node:test";

import { QueryClient } from "@tanstack/react-query";

import { projectKeys, taskKeys } from "../user-query-keys.js";

import { syncTaskCache } from "../../features/tasks/task-cache.js"; 

import {
	isActiveScope,
	requireScopedUser,
} from "../../features/auth/session-scope.js";

import {
	clearPreviousSessionQueries,
	sessionKey,
} from "../../features/auth/session-cache.js";

// Test 1: Separate every resource cache by identity.
test("separates resource lists and task details by UID", () => {
	assert.notDeepEqual(projectKeys.list("a"), projectKeys.list("b"));

	assert.notDeepEqual(taskKeys.list("a"), taskKeys.list("b"));

	assert.notDeepEqual(
		taskKeys.detail("a", "task-1"),
		taskKeys.detail("b", "task-1"),
	);

	assert.notDeepEqual(
		taskKeys.detail("a", "task-1"),
		taskKeys.detail("a", "task-2"),
	);
});

// Test 2: Invalidate only the selected identity's queries.
test("scoped invalidation leaves another user's cache unchanged", async () => {
	const client = new QueryClient();

	client.setQueryData(projectKeys.list("a"), []);

	client.setQueryData(projectKeys.list("b"), []);

	client.setQueryData(taskKeys.list("a"), []);

	client.setQueryData(taskKeys.list("b"), []);

	client.setQueryData(taskKeys.detail("a", "task-1"), { id: "task-1" });

	client.setQueryData(taskKeys.detail("b", "task-1"), { id: "task-1" });

	// Invalidate only User A's resources.
	await client.invalidateQueries({
		queryKey: projectKeys.all("a"),

		refetchType: "none",
	});

	await client.invalidateQueries({
		queryKey: taskKeys.all("a"),

		refetchType: "none",
	});

	// User A's queries must be invalidated.
	for (const key of [
		projectKeys.list("a"),
		taskKeys.list("a"),
		taskKeys.detail("a", "task-1"),
	]) {
		assert.equal(client.getQueryState(key).isInvalidated, true);
	}

	// User B's queries must remain unchanged.
	for (const key of [
		projectKeys.list("b"),
		taskKeys.list("b"),
		taskKeys.detail("b", "task-1"),
	]) {
		assert.equal(client.getQueryState(key).isInvalidated, false);
	}

	client.clear();
});

// Test 3: Update only the selected identity's task cache.
test("synchronizes a task only within the selected identity's cache", () => {
	const client = new QueryClient();

	const aKey = taskKeys.detail("a", "task-1");

	const bKey = taskKeys.detail("b", "task-1");

	const originalTask = {
		id: "task-1",

		status: "TODO",
	};

	client.setQueryData(taskKeys.list("a"), [originalTask]);

	client.setQueryData(taskKeys.list("b"), [originalTask]);

	client.setQueryData(aKey, originalTask);

	client.setQueryData(bKey, originalTask);

	// Complete only User A's task.
	syncTaskCache(client, "a", {
		...originalTask,

		status: "DONE",
	});

	// Verify isolated task detail updates.
	assert.equal(client.getQueryData(aKey).status, "DONE");

	assert.equal(client.getQueryData(bKey).status, "TODO");

	// Verify isolated task list updates.
	assert.equal(client.getQueryData(taskKeys.list("a"))[0].status, "DONE");

	assert.equal(client.getQueryData(taskKeys.list("b"))[0].status, "TODO");

	client.clear();
});

// Test 4: Clear previous resources when switching accounts.
test("account switching removes scoped resource queries", () => {
	const client = new QueryClient();

	client.setQueryData(projectKeys.list("a"), []);

	client.setQueryData(taskKeys.list("a"), []);

	client.setQueryData(taskKeys.detail("a", "task-1"), { id: "task-1" });

	// Create the incoming verified user instance's profile key.
	const incomingKey = sessionKey({
		uid: "b",

		emailVerified: true,
	});

	client.setQueryData(incomingKey, {
		id: "b",
	});

	// Simulate switching to User B.
	clearPreviousSessionQueries(client, incomingKey);

	// Only the incoming profile must remain.
	assert.equal(client.getQueryCache().getAll().length, 1);

	assert.deepEqual(client.getQueryData(incomingKey), { id: "b" });

	client.clear();
});

// Test 5: Reject requests associated with invalid identities.
test("rejects stale, missing and unverified identities", () => {
	const userA = {
		uid: "a",

		emailVerified: true,
	};

	const userB = {
		uid: "b",

		emailVerified: true,
	};

	// Accept the correct verified identity.
	assert.equal(requireScopedUser(userA, "a"), userA);

	// Reject User B when the request expects User A.
	assert.equal(isActiveScope(userB, "a"), false);

	// Reject invalid authentication scopes.
	for (const [user, uid] of [
		[userB, "a"],

		[userA, null],

		[null, "a"],

		[{ ...userA, emailVerified: false }, "a"],
	]) {
		assert.throws(() => requireScopedUser(user, uid), { status: 401 });
	}
});
