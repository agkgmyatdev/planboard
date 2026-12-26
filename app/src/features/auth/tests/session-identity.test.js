import assert from "node:assert/strict";
import { test } from "node:test";

import { withVerifiedSession } from "../session-scope.js";

// Create a verified Firebase user fixture.
function verifiedUser(uid = "user-a") {
	return { uid, emailVerified: true };
}

// Test active authentication.
test("returns the profile for the active verified user", async () => {
	const user = verifiedUser();
	const profile = { id: "profile-a" };

	assert.equal(
		await withVerifiedSession(
			user,
			() => user,
			async () => profile,
		),
		profile,
	);
});

// Test missing and replaced identities.
test("rejects missing or replaced identities before loading", async () => {
	const user = verifiedUser();

	for (const current of [null, verifiedUser("user-b"), verifiedUser()]) {
		await assert.rejects(
			withVerifiedSession(
				user,
				() => current,
				() => assert.fail("Unexpected request"),
			),
			{ status: 401 },
		);
	}

	await assert.rejects(
		withVerifiedSession(
			null,
			() => null,
			() => assert.fail("Unexpected request"),
		),
		{ status: 401 },
	);
});

// Test email verification enforcement.
test("rejects unverified users before loading", async () => {
	const user = {
		...verifiedUser(),
		emailVerified: false,
	};

	await assert.rejects(
		withVerifiedSession(
			user,
			() => user,
			() => assert.fail("Unexpected request"),
		),
		{ status: 403 },
	);
});

// Test authentication changes during profile loading.
test("rejects a profile completed after logout or account switching", async () => {
	const user = verifiedUser();

	for (const replacement of [null, verifiedUser("user-b"), verifiedUser()]) {
		let current = user;

		const { promise, resolve } = Promise.withResolvers();

		const pending = withVerifiedSession(
			user,
			() => current,
			() => promise,
		);

		current = replacement;

		resolve({ id: "profile-a" });

		await assert.rejects(pending, { status: 401 });
	}
});

// Test verification changes during profile loading.
test("rejects a profile completed after verification state changes", async () => {
	const user = verifiedUser();

	const { promise, resolve } = Promise.withResolvers();

	const pending = withVerifiedSession(
		user,
		() => user,
		() => promise,
	);

	user.emailVerified = false;

	resolve({ id: "profile-a" });

	await assert.rejects(pending, { status: 403 });
});
