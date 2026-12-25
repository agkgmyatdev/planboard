import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

// Configure a test-only environment before importing modules.
Object.assign(process.env, {
	NODE_ENV: "test",
	CLIENT_URL: "http://localhost:5173",
	DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
	FIREBASE_PROJECT_ID: "demo-planboard-security-tests",
	ACCOUNT_DELETION_ENABLED: "false",
});

// Load application modules after configuring the environment.
const { prisma } = await import("../src/lib/db/prisma.ts");

const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

const { app } = await import("../src/app.ts");

// Create fictional test identities.
const userA = {
	id: "00000000-0000-4000-8000-000000000001",
	name: "User A",
	email: "a@example.invalid",
	avatarUrl: null,
};

const userB = {
	id: "00000000-0000-4000-8000-000000000002",
	name: "User B",
	email: "b@example.invalid",
	avatarUrl: null,
};

// Create fictional projects belonging to different users.
const projects = [
	{
		id: "00000000-0000-4000-8000-000000000011",
		userId: userA.id,
		name: "First project",
	},
	{
		id: "00000000-0000-4000-8000-000000000012",
		userId: userA.id,
		name: "Second project",
	},
	{
		id: "00000000-0000-4000-8000-000000000013",
		userId: userB.id,
		name: "Private project",
	},
];

// Define a valid UUID that does not belong to any project.
const missingId = "00000000-0000-4000-8000-000000000099";

// Track project lookup conditions.
const lookups = [];

// Store the temporary server and its address.
let server;
let baseUrl;

// Configure mocked services before running tests.
before(async () => {
	// Stub Firebase verification without issuing real tokens.
	firebaseAdminAuth.verifyIdToken = async (token, checkRevoked) => {
		// Ensure token revocation checking remains enabled.
		assert.equal(checkRevoked, true);

		// Simulate a revoked authentication token.
		if (token === "revoked") {
			throw Object.assign(new Error("Revoked token"), {
				code: "auth/id-token-revoked",
			});
		}

		// Reject unsupported synthetic tokens.
		if (!["user-a", "user-b", "unverified"].includes(token)) {
			throw Object.assign(new Error("Invalid token"), {
				code: "auth/invalid-id-token",
			});
		}

		// Resolve the corresponding test identity.
		const user = token === "user-b" ? userB : userA;

		// Return a simulated decoded Firebase ID token.
		return {
			uid: token === "user-b" ? "uid-b" : "uid-a",

			email: user.email,

			email_verified: token !== "unverified",

			firebase: {
				sign_in_provider: "password",
			},
		};
	};

	// Replace account synchronization with an in-memory transaction.
	prisma.$transaction = async (operation) =>
		operation({
			$queryRaw: async () => [],

			accountDeletion: {
				findUnique: async () => null,
			},

			user: {
				findUnique: async ({ where }) =>
					where.firebaseUid === "uid-b" ? userB : userA,
			},
		});

	// Simulate filtering by the supplied project ID and owner.
	const findProject = async ({ where }) => {
		// Record lookup conditions for security assertions.
		lookups.push(where);

		const project = projects.find(
			(item) =>
				item.userId === where.userId &&
				(where.id === undefined || item.id === where.id),
		);

		// Return only the expected public fields.
		return project
			? {
					id: project.id,
					name: project.name,
				}
			: null;
	};

	// Mock the legacy project lookup method.
	prisma.project.findFirst = findProject;

	// Require a unique project ID for the current lookup method.
	prisma.project.findUnique = async (args) => {
		assert.ok(args.where.id, "A unique project ID is required");

		return findProject(args);
	};

	// Return only projects belonging to the authenticated owner.
	prisma.project.findMany = async ({ where }) =>
		projects
			.filter((item) => item.userId === where.userId)
			.map(({ id, name }) => ({
				id,
				name,
			}));

	// Mock task list queries.
	prisma.task.findMany = async () => [];

	// Start a temporary local HTTP server.
	server = app.listen(0, "127.0.0.1");

	// Wait until the temporary server is ready.
	await once(server, "listening");

	// Resolve the dynamically assigned server address.
	baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Clean up resources after all tests finish.
after(async () => {
	if (server) {
		await new Promise((resolve, reject) => {
			server.close((error) => (error ? reject(error) : resolve()));
		});
	}
});

// Send requests using synthetic authentication credentials.
function request(path, token = "user-a") {
	return fetch(`${baseUrl}${path}`, {
		headers: token
			? {
					Authorization: `Bearer ${token}`,
				}
			: {},
	});
}

// Verify that HTTP caching is disabled.
function assertNoStore(response) {
	assert.equal(response.headers.get("cache-control"), "no-store");
}

// Test 1: Return the exact requested project.
test("returns the exact requested project owned by the user", async () => {
	const project = projects[1];

	const response = await request(`/api/projects/${project.id}`);

	assert.equal(response.status, 200);

	// Ensure both project ID and ownership are checked.
	assert.deepEqual(lookups.at(-1), {
		id: project.id,
		userId: userA.id,
	});

	// Verify that the requested project is returned.
	assert.equal((await response.json()).project.id, project.id);

	assertNoStore(response);
});

// Test 2: Deny access to another user's project.
test("denies access to a project belonging to another user", async () => {
	const response = await request(`/api/projects/${projects[2].id}`);

	assert.equal(response.status, 404);

	// Ensure the lookup uses the authenticated user's ID.
	assert.deepEqual(lookups.at(-1), {
		id: projects[2].id,
		userId: userA.id,
	});

	assertNoStore(response);
});

// Test 3: Return 404 when a project does not exist.
test("returns 404 for a missing project", async () => {
	const response = await request(`/api/projects/${missingId}`);

	assert.equal(response.status, 404);

	assertNoStore(response);
});

// Test 4: Reject malformed project IDs.
test("rejects malformed project IDs before the project lookup", async () => {
	const count = lookups.length;

	const response = await request("/api/projects/not-a-uuid");

	assert.equal(response.status, 400);

	// Ensure that no project lookup was performed.
	assert.equal(lookups.length, count);

	assertNoStore(response);
});

// Test 5: Reject unauthenticated requests.
test("denies requests without credentials", async () => {
	const response = await request("/api/projects", null);

	assert.equal(response.status, 401);

	assertNoStore(response);
});

// Test 6: Reject invalid and revoked authentication tokens.
test("rejects invalid or revoked tokens", async () => {
	for (const token of ["invalid", "revoked"]) {
		const response = await request("/api/projects", token);

		assert.equal(response.status, 401);

		assertNoStore(response);
	}
});

// Test 7: Require a verified email address.
test("rejects unverified accounts", async () => {
	const response = await request("/api/projects", "unverified");

	assert.equal(response.status, 403);

	assertNoStore(response);
});

// Test 8: Scope project lists to the authenticated user.
test("scopes project lists to the authenticated user", async () => {
	const response = await request("/api/projects", "user-b");

	assert.equal(response.status, 200);

	// Ensure only User B's project is returned.
	assert.deepEqual((await response.json()).projects, [
		{
			id: projects[2].id,
			name: projects[2].name,
		},
	]);

	assertNoStore(response);
});

// Test 9: Prevent HTTP caching of private responses.
test("prevents HTTP caching of private API responses", async () => {
	for (const path of ["/api/auth/me", "/api/projects", "/api/tasks"]) {
		const response = await request(path);

		assert.equal(response.status, 200);

		assertNoStore(response);
	}
});

// Test 10: Reject malformed JSON without exposing its contents.
test("sanitizes malformed JSON errors", async () => {
	const response = await fetch(`${baseUrl}/api/projects`, {
		method: "POST",

		headers: {
			Authorization: "Bearer user-a",
			"Content-Type": "application/json",
		},

		body: '{"name":"private-test-marker",',
	});

	assert.equal(response.status, 400);

	assert.deepEqual(await response.json(), {
		message: "Invalid request body",
	});

	assertNoStore(response);
});

// Test 11: Preserve the request body-size limit.
test("sanitizes oversized request errors", async () => {
	const response = await fetch(`${baseUrl}/api/projects`, {
		method: "POST",

		headers: {
			Authorization: "Bearer user-a",
			"Content-Type": "application/json",
		},

		body: JSON.stringify({
			name: "a".repeat(11_000),
		}),
	});

	assert.equal(response.status, 413);

	assert.deepEqual(await response.json(), {
		message: "Request body is too large",
	});

	assertNoStore(response);
});

// Test 12: Reject arbitrary status properties on dependency errors.
test("masks unexpected dependency errors", async () => {
	// Preserve the original mocked database method.
	const original = prisma.project.findMany;

	try {
		// Simulate an unexpected dependency failure.
		prisma.project.findMany = async () => {
			throw Object.assign(new Error("private-test-marker"), {
				status: 400,
			});
		};

		const response = await request("/api/projects");

		assert.equal(response.status, 500);

		// Ensure internal error details are not exposed.
		assert.deepEqual(await response.json(), {
			message: "Internal server error",
		});

		assertNoStore(response);
	} finally {
		// Restore the original mocked database method.
		prisma.project.findMany = original;
	}
});

// Test 13: Mask internal application errors.
test("masks internal HTTP error messages", async () => {
	const { createHttpError } = await import("../src/lib/errors/httpError.ts");

	const original = prisma.project.findMany;

	try {
		// Simulate an internal application error.
		prisma.project.findMany = async () => {
			throw createHttpError(500, "private-test-marker");
		};

		const response = await request("/api/projects");

		assert.equal(response.status, 500);

		// Ensure internal error messages remain private.
		assert.deepEqual(await response.json(), {
			message: "Internal server error",
		});

		assertNoStore(response);
	} finally {
		prisma.project.findMany = original;
	}
});

// Test 14: Preserve only approved service-unavailable messages.
test("sanitizes service-unavailable errors", async () => {
	const { createHttpError } = await import("../src/lib/errors/httpError.ts");

	const original = prisma.project.findMany;

	try {
		for (const [input, expected] of [
			["private-test-marker", "Service temporarily unavailable"],
			[
				"Account deletion is temporarily unavailable",
				"Account deletion is temporarily unavailable",
			],
		]) {
			// Simulate service-unavailable responses.
			prisma.project.findMany = async () => {
				throw createHttpError(503, input);
			};

			const response = await request("/api/projects");

			assert.equal(response.status, 503);

			// Verify that only approved messages are exposed.
			assert.deepEqual(await response.json(), {
				message: expected,
			});

			assertNoStore(response);
		}
	} finally {
		prisma.project.findMany = original;
	}
});

// Test 15: Verify the JSON rate-limit response.
// Run last because this exhausts the local test server's limit.
test("returns a JSON rate-limit response", async () => {
	for (let attempt = 0; attempt < 101; attempt += 1) {
		const response = await request("/api/health");

		// Verify the response after reaching the rate limit.
		if (response.status === 429) {
			assert.deepEqual(await response.json(), {
				message: "Too many requests. Try again later.",
			});

			assertNoStore(response);

			return;
		}

		// Verify successful requests before the rate limit.
		assert.equal(response.status, 200);

		// Consume the response body.
		await response.json();
	}

	// Fail if the expected rate limit is not enforced.
	assert.fail("Rate limit was not enforced");
});
