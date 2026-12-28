import assert from "node:assert/strict";
import { test } from "node:test";

import { createAuthOperationGate } from "../auth-operation.js";

// Test 1: Start immediately and expose only the operation name.
test("starts immediately and exposes only the operation name", async () => {
	const gate = createAuthOperationGate();

	let started = false;

	const request = gate.run("login", async () => {
		started = true;

		assert.equal(gate.getSnapshot(), "login");
	});

	assert.equal(started, true);

	assert.equal(gate.getSnapshot(), "login");

	assert.equal(await request, true);

	assert.equal(gate.getSnapshot(), null);
});

// Test 2: Prevent overlapping authentication requests.
test("rejects overlapping authentication operations", async () => {
	const gate = createAuthOperationGate();

	let finish;

	const first = gate.run(
		"login",
		() =>
			new Promise((resolve) => {
				finish = resolve;
			}),
	);

	let started = false;

	assert.equal(
		await gate.run("google", () => {
			started = true;
		}),
		false,
	);

	assert.equal(started, false);

	finish();

	await first;

	assert.equal(gate.getSnapshot(), null);
});

// Test 3: Release the operation lock after failure.
test("releases the lock after failure", async () => {
	const gate = createAuthOperationGate();

	await assert.rejects(
		gate.run("register", async () => {
			throw new Error("Failed");
		}),
		/Failed/,
	);

	assert.equal(gate.getSnapshot(), null);

	assert.equal(await gate.run("login", async () => {}), true);
});

// Test 4: Notify subscribers and remove unused subscriptions.
test("notifies subscribers and supports unsubscribe", async () => {
	const gate = createAuthOperationGate();

	const snapshots = [];

	const unsubscribe = gate.subscribe(() => {
		snapshots.push(gate.getSnapshot());
	});

	await gate.run("reset", async () => {});

	unsubscribe();

	await gate.run("login", async () => {});

	assert.deepEqual(snapshots, ["reset", null]);
});

// Test 5: Do not expose the authentication result.
test("does not expose action results in the operation snapshot", async () => {
	const gate = createAuthOperationGate();

	const result = await gate.run("google", async () => ({
		fakeCredential: "test-only",
	}));

	assert.equal(result, true);

	assert.equal(gate.getSnapshot(), null);
});

// Hold deletion exclusively until its asynchronous work finishes.
test("blocks competing authentication actions during account deletion", async () => {
	const gate = createAuthOperationGate();

	let finish;

	const deletion = gate.run(
		"delete-account",
		() =>
			new Promise((resolve) => {
				finish = resolve;
			}),
	);

	try {
		for (const name of [
			"logout",
			"change-password",
			"set-password",
			"delete-account",
		]) {
			assert.equal(
				await gate.run(name, () => {
					assert.fail("Competing action started");
				}),
				false,
			);
		}

		assert.equal(gate.getSnapshot(), "delete-account");
	} finally {
		finish();
	}

	await deletion;

	// Verify that the lock is released after deletion.
	assert.equal(gate.getSnapshot(), null);

	// Allow subsequent authentication operations.
	assert.equal(await gate.run("logout", async () => {}), true);
});
