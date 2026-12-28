import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

// Use isolated configuration and never contact real services.
Object.assign(process.env, {
	NODE_ENV: "test",
	APP_ENV: "test",
	TRUST_PROXY_HOPS: "0",
	CLIENT_URL: "http://localhost:5173",
	DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
	FIREBASE_PROJECT_ID: "demo-planboard-deletion-http-tests",
	ACCOUNT_DELETION_ENABLED: "false",
});

// Import application modules after configuring the environment.
const { app } = await import("../src/app.ts");

const { env } = await import("../src/config/env.ts");

const { prisma } = await import("../src/lib/db/prisma.ts");

const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

// Verify the complete account deletion HTTP flow.
test("protects the account deletion HTTP endpoint", async (t) => {
	const firebaseUid = "test-owner";

	const userId = "00000000-0000-4000-8000-000000000001";

	const requestedAt = new Date("2026-01-01T00:00:00Z");

	let record = null;

	const originalTransaction = prisma.$transaction;

	const originalEnabled = env.ACCOUNT_DELETION_ENABLED;

	// Restore application configuration and database methods.
	t.after(() => {
		prisma.$transaction = originalTransaction;

		env.ACCOUNT_DELETION_ENABLED = originalEnabled;
	});

	// Simulate verified recent and outdated Firebase sessions.
	t.mock.method(
		firebaseAdminAuth,
		"verifyIdToken",
		async (token, revoked) => {
			assert.equal(revoked, true);

			assert.ok(["recent", "old"].includes(token));

			return {
				uid: firebaseUid,

				email: "owner@example.invalid",

				email_verified: true,

				auth_time:
					Math.floor(Date.now() / 1000) - (token === "old" ? 600 : 0),

				firebase: {
					sign_in_provider: "password",
				},
			};
		},
	);

	// Prevent direct Firebase deletion from the HTTP endpoint.
	const removeFirebase = t.mock.method(
		firebaseAdminAuth,
		"deleteUser",
		async () => {
			assert.fail("Firebase deletion must be performed by the worker");
		},
	);

	// Simulate creating a durable account deletion request.
	const create = t.mock.fn(async (args) => {
		assert.deepEqual(args.data, {
			firebaseUid,
		});

		record = {
			requestedAt,
			completedAt: null,
		};

		return record;
	});

	// Allow deletion only for the authenticated local account.
	const removeLocal = t.mock.fn(async (args) => {
		assert.deepEqual(args.where, {
			id: userId,
			firebaseUid,
		});

		return { id: userId };
	});

	// Replace every database operation used by the deletion service.
	const transaction = t.mock.fn(async (callback) =>
		callback({
			$queryRaw: async () => [],

			accountDeletion: {
				findUnique: async (args) => {
					assert.deepEqual(args.where, {
						firebaseUid,
					});

					return record;
				},

				create,
			},

			user: {
				findUnique: async (args) => {
					assert.deepEqual(args.where, {
						firebaseUid,
					});

					return { id: userId };
				},

				delete: removeLocal,
			},

			task: {
				findFirst: async () => null,
			},
		}),
	);

	prisma.$transaction = transaction;

	// Start a temporary local HTTP server.
	const server = app.listen(0, "127.0.0.1");

	await once(server, "listening");

	// Close the HTTP server when the test finishes.
	t.after(async () => {
		await new Promise((resolve, reject) => {
			server.close((error) => (error ? reject(error) : resolve()));
		});
	});

	const url = `http://127.0.0.1:${server.address().port}/api/auth/account`;

	// Submit a forged identity to verify ownership protection.
	function request(token) {
		return fetch(url, {
			method: "DELETE",

			headers: {
				"Content-Type": "application/json",

				...(token
					? {
							Authorization: `Bearer ${token}`,
						}
					: {}),
			},

			body: JSON.stringify({
				firebaseUid: "another-user",
			}),
		});
	}

	// Reject unauthorized, outdated, and disabled deletion requests.
	for (const [token, status, message] of [
		[null, 401, "Authentication required"],

		["old", 403, "Recent authentication required"],

		["recent", 503, "Account deletion is temporarily unavailable"],
	]) {
		const response = await request(token);

		assert.equal(response.status, status);

		assert.equal(response.headers.get("cache-control"), "no-store");

		assert.deepEqual(await response.json(), {
			message,
		});
	}

	// Rejected requests must never access the deletion transaction.
	assert.equal(transaction.mock.callCount(), 0);

	// Enable deletion only inside this isolated test.
	env.ACCOUNT_DELETION_ENABLED = true;

	// Verify successful and repeated deletion requests.
	for (let attempt = 0; attempt < 2; attempt += 1) {
		const response = await request("recent");

		assert.equal(response.status, 202);

		assert.equal(response.headers.get("cache-control"), "no-store");

		assert.deepEqual(await response.json(), {
			deletion: {
				status: "pending",

				requestedAt: requestedAt.toISOString(),

				completedAt: null,
			},
		});
	}

	// Repeated requests must not delete the local account again.
	assert.equal(create.mock.callCount(), 1);

	assert.equal(removeLocal.mock.callCount(), 1);

	// Firebase deletion must remain the worker's responsibility.
	assert.equal(removeFirebase.mock.callCount(), 0);
});
