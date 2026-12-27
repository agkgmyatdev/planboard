import assert from "node:assert/strict";

import { test } from "node:test";

import { QueryClient } from "@tanstack/react-query";

import { taskKeys } from "../../../lib/user-query-keys.js";

import { insertTaskCache, removeTaskCache } from "../task-cache.js";

// Verify that confirmed creation updates only an existing owner list.
test("inserts a confirmed task into its owner's cached list", (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	const oldTask = {
		id: "old",
		title: "Existing task",
	};

	const newTask = {
		id: "new",
		title: "New task",
	};

	// Populate separate caches for two users.
	client.setQueryData(taskKeys.list("a"), [oldTask]);

	client.setQueryData(taskKeys.list("b"), [oldTask]);

	// Insert the confirmed task and repeat the same result.
	insertTaskCache(client, "a", newTask);

	insertTaskCache(client, "a", newTask);

	// Verify that no duplicate task is created.
	assert.deepEqual(client.getQueryData(taskKeys.list("a")), [
		newTask,
		oldTask,
	]);

	// Verify that another user's cache remains unchanged.
	assert.deepEqual(client.getQueryData(taskKeys.list("b")), [oldTask]);
});

// Never mark an incomplete collection as a loaded task list.
test("does not create a partial task list when its cache is missing", (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	// Simulate a successful mutation without an existing list.
	insertTaskCache(client, "a", {
		id: "new",
	});

	removeTaskCache(client, "a", "old");

	// Verify that the task list cache remains unavailable.
	assert.equal(client.getQueryState(taskKeys.list("a")), undefined);
});

// Verify that deletion preserves unrelated tasks and identities.
test("removes a confirmed task only from its owner's caches", (t) => {
	const client = new QueryClient();

	t.after(() => client.clear());

	const deleted = {
		id: "deleted",
	};

	const kept = {
		id: "kept",
	};

	// Populate separate list and detail caches.
	for (const uid of ["a", "b"]) {
		client.setQueryData(taskKeys.list(uid), [deleted, kept]);

		client.setQueryData(taskKeys.detail(uid, deleted.id), deleted);

		client.setQueryData(taskKeys.detail(uid, kept.id), kept);
	}

	// Remove the confirmed deletion for User A.
	removeTaskCache(client, "a", deleted.id);

	// Verify that only the selected task is removed.
	assert.deepEqual(client.getQueryData(taskKeys.list("a")), [kept]);

	assert.equal(
		client.getQueryState(taskKeys.detail("a", deleted.id)),
		undefined,
	);

	// Preserve unrelated task details.
	assert.deepEqual(client.getQueryData(taskKeys.detail("a", kept.id)), kept);

	// Verify that User B's task list remains unchanged.
	assert.deepEqual(client.getQueryData(taskKeys.list("b")), [deleted, kept]);

	// Preserve User B's task detail.
	assert.deepEqual(
		client.getQueryData(taskKeys.detail("b", deleted.id)),
		deleted,
	);
});
