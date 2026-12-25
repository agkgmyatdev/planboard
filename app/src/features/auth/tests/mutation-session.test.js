import assert from "node:assert/strict";
import { test } from "node:test";

import { QueryClient } from "@tanstack/react-query";

import { createMutationSession } from "../mutation-session.js";

import { clearPrivateMutations } from "../mutation-cache.js";

// Create a simulated verified Firebase user.
const verifiedUser = (uid) => ({
	uid,
	emailVerified: true,
});

// Test 1: Accept a valid authentication session.
test("accepts the current verified session", () => {
	const session = createMutationSession();

	const user = verifiedUser("a");

	const scope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	assert.equal(session.require(scope, user), user);
});

// Test 2: Reject requests belonging to a different user.
test("rejects a different Firebase user", () => {
	const session = createMutationSession();

	const user = verifiedUser("a");

	const scope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	assert.throws(() => session.require(scope, verifiedUser("b")), {
		status: 401,
	});
});

// Test 3: Reject an old generation after signing in again.
test("rejects an old generation after signing in again with the same UID", () => {
	const session = createMutationSession();

	const user = verifiedUser("a");

	const oldScope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	// Simulate signing out.
	session.advance(null);

	// Simulate signing in again with the same account.
	const newScope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	assert.equal(session.isActive(oldScope, user), false);

	assert.equal(session.isActive(newScope, user), true);
});

// Test 4: Reject unverified Firebase accounts.
test("rejects unverified users", () => {
	const session = createMutationSession();

	const user = {
		uid: "a",
		emailVerified: false,
	};

	const scope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	assert.equal(session.isActive(scope, user), false);
});

// Test 5: Ignore delayed results from an outdated session.
test("suppresses a delayed result from an outdated session", async () => {
	const session = createMutationSession();

	const user = verifiedUser("a");

	const scope = {
		uid: user.uid,
		sessionId: session.advance(user),
	};

	let resolve;

	// Simulate an asynchronous server response.
	const pending = new Promise((done) => {
		resolve = done;
	});

	const result = pending.then((data) =>
		session.isActive(scope, user) ? data : null,
	);

	// Change the session while the request is pending.
	session.advance(null);

	session.advance(user);

	// Resolve the previous session's request.
	resolve({ id: "old-task" });

	assert.equal(await result, null);
});

// Test 6: Remove private mutations without affecting login.
test("removes only private mutation records", () => {
	const client = new QueryClient();

	const cache = client.getMutationCache();

	cache.build(client, {
		mutationKey: ["private", "a", 1],
	});

	cache.build(client, {
		mutationKey: ["private", "account-deletion"],
	});

	cache.build(client, {
		mutationKey: ["auth", "login"],
	});

	clearPrivateMutations(client);

	assert.deepEqual(
		cache.getAll().map((mutation) => mutation.options.mutationKey),
		[["auth", "login"]],
	);

	client.clear();
});
