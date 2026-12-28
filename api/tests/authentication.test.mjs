import assert from "node:assert/strict";
import { test } from "node:test";

// Configure isolated authentication tests.
Object.assign(process.env, {
	NODE_ENV: "test",
	APP_ENV: "test",
	CLIENT_URL: "http://localhost:5173",
	DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
	FIREBASE_PROJECT_ID: "demo-planboard-auth-tests",
	TRUST_PROXY_HOPS: "0",
	ACCOUNT_DELETION_ENABLED: "false",
});

// Import services after configuring the test environment.
const { firebaseAdminAuth } = await import("../src/lib/firebase-admin.ts");

const { prisma } = await import("../src/lib/db/prisma.ts");

const { requireAuth, requireRecentAuth } =
	await import("../src/middlewares/requireAuth.ts");

// Create a synthetic decoded Firebase token.
function createDecodedToken(overrides = {}) {
	return {
		uid: "test-firebase-uid",
		email: "user@example.invalid",
		email_verified: true,
		auth_time: Math.floor(Date.now() / 1000),

		firebase: {
			sign_in_provider: "password",
		},

		...overrides,
	};
}

// Create an isolated request and response context.
function createContext(t) {
	return {
		req: {
			method: "GET",

			headers: {
				authorization: "Bearer synthetic-token",
			},
		},

		res: {
			locals: {},
		},

		next: t.mock.fn(),
	};
}

// Prevent real account lookups during authentication tests.
function mockAccountLookup(t, implementation) {
	const original = prisma.$queryRaw;

	const query = t.mock.fn(implementation);

	prisma.$queryRaw = query;

	t.after(() => {
		prisma.$queryRaw = original;
	});

	return query;
}

// Verify supported authentication providers.
test("accepts password and Google identities", async (t) => {
	const user = {
		id: "00000000-0000-4000-8000-000000000001",
		name: "Test User",
		email: "user@example.invalid",
		avatarUrl: null,
	};

	const lookup = mockAccountLookup(t, async () => [
		{
			...user,
			deletionRequested: false,
		},
	]);

	for (const provider of ["password", "google.com"]) {
		await t.test(provider, async (subtest) => {
			const { req, res, next } = createContext(subtest);

			subtest.mock.method(
				firebaseAdminAuth,
				"verifyIdToken",
				async (token, checkRevoked) => {
					assert.equal(token, "synthetic-token");

					assert.equal(checkRevoked, true);

					return createDecodedToken({
						firebase: {
							sign_in_provider: provider,
						},
					});
				},
			);

			await requireAuth(req, res, next);

			assert.equal(res.locals.firebaseUid, "test-firebase-uid");

			assert.equal(res.locals.userId, user.id);

			assert.deepEqual(res.locals.user, user);

			assert.equal(next.mock.callCount(), 1);
		});
	}

	assert.equal(lookup.mock.callCount(), 2);
});

// Reject identities that do not meet application requirements.
test("rejects unsupported or incomplete identities", async (t) => {
	const lookup = mockAccountLookup(t, async () => {
		throw new Error("Account lookup must not run");
	});

	const cases = [
		{
			name: "Unsupported provider",

			token: createDecodedToken({
				firebase: {
					sign_in_provider: "anonymous",
				},
			}),

			message: "Unsupported sign-in provider",
		},

		{
			name: "Missing email",

			token: createDecodedToken({
				email: undefined,
			}),

			message: "Email address is required",
		},

		{
			name: "Unverified email",

			token: createDecodedToken({
				email_verified: false,
			}),

			message: "Please verify your email address",
		},
	];

	for (const item of cases) {
		await t.test(item.name, async (subtest) => {
			const { req, res, next } = createContext(subtest);

			subtest.mock.method(
				firebaseAdminAuth,
				"verifyIdToken",
				async () => item.token,
			);

			await assert.rejects(
				() => requireAuth(req, res, next),

				{
					status: 403,
					message: item.message,
				},
			);

			assert.equal(next.mock.callCount(), 0);

			assert.deepEqual(res.locals, {});
		});
	}

	assert.equal(lookup.mock.callCount(), 0);
});

// Verify rejected Firebase authentication credentials.
test("rejects invalid authentication sessions", async (t) => {
	const codes = [
		"auth/invalid-id-token",
		"auth/id-token-expired",
		"auth/id-token-revoked",
		"auth/user-disabled",
		"auth/user-not-found",
	];

	for (const code of codes) {
		await t.test(code, async (subtest) => {
			const { req, res, next } = createContext(subtest);

			subtest.mock.method(
				firebaseAdminAuth,
				"verifyIdToken",
				async () => {
					throw Object.assign(new Error("private-error"), {
						code,
					});
				},
			);

			await assert.rejects(
				() => requireAuth(req, res, next),

				{
					status: 401,
					message: "Invalid or expired session",
				},
			);

			assert.equal(next.mock.callCount(), 0);

			assert.deepEqual(res.locals, {});
		});
	}
});

// Fail closed when the authentication service is unavailable.
test("returns a safe error when Firebase verification fails", async (t) => {
	const { req, res, next } = createContext(t);

	t.mock.method(firebaseAdminAuth, "verifyIdToken", async () => {
		throw new Error("private-infrastructure-details");
	});

	await assert.rejects(
		() => requireAuth(req, res, next),

		{
			status: 503,
			message: "Authentication service is temporarily unavailable",
		},
	);

	assert.equal(next.mock.callCount(), 0);

	assert.deepEqual(res.locals, {});
});

// Never log untrusted Firebase error fields during development.
test("does not log private Firebase error details", async (t) => {
	const { env } = await import("../src/config/env.ts");

	const original = env.NODE_ENV;

	env.NODE_ENV = "development";

	t.after(() => {
		env.NODE_ENV = original;
	});

	const errors = t.mock.method(console, "error", () => {});

	const timings = t.mock.method(console, "info", () => {});

	const { req, res, next } = createContext(t);

	t.mock.method(firebaseAdminAuth, "verifyIdToken", async () => {
		throw Object.assign(
			new Error("private-error-marker"),

			{
				code: "private-code-marker",
			},
		);
	});

	await assert.rejects(
		() => requireAuth(req, res, next),

		{
			status: 503,
			message: "Authentication service is temporarily unavailable",
		},
	);

	assert.equal(errors.mock.callCount(), 0);

	assert.equal(next.mock.callCount(), 0);

	assert.equal(timings.mock.callCount(), 1);

	const serialized = JSON.stringify(timings.mock.calls[0].arguments);

	assert.doesNotMatch(
		serialized,
		/private-(error|code)-marker|synthetic-token/,
	);
});

// Verify that production authentication logs expose only safe codes.
test("logs only sanitized Firebase error codes in production", async (t) => {
	const { env } = await import("../src/config/env.ts");

	const original = env.NODE_ENV;

	env.NODE_ENV = "production";

	t.after(() => {
		env.NODE_ENV = original;
	});

	const cases = [
		{
			code: "app/invalid-credential",
			expectedCode: "app/invalid-credential",
		},
		{
			code: "auth/insufficient-permission",
			expectedCode: "auth/insufficient-permission",
		},
		{
			code: "private-code-marker",
			expectedCode: "unknown",
		},
		{
			code: undefined,
			expectedCode: "unknown",
		},
	];

	for (const { code, expectedCode } of cases) {
		await t.test(expectedCode, async (subtest) => {
			const errors = subtest.mock.method(
				console,
				"error",
				() => {},
			);

			const { req, res, next } = createContext(subtest);

			subtest.mock.method(
				firebaseAdminAuth,
				"verifyIdToken",
				async () => {
					throw Object.assign(
						new Error("private-error-marker"),
						{ code },
					);
				},
			);

			await assert.rejects(
				() => requireAuth(req, res, next),
				{
					status: 503,
					message:
						"Authentication service is temporarily unavailable",
				},
			);

			assert.equal(errors.mock.callCount(), 1);

			assert.deepEqual(
				errors.mock.calls[0].arguments,
				[
					"Firebase identity verification failed",
					{ code: expectedCode },
				],
			);

			const serialized = JSON.stringify(
				errors.mock.calls[0].arguments,
			);

			assert.doesNotMatch(
				serialized,
				/private-(error|code)-marker|synthetic-token/,
			);

			assert.equal(next.mock.callCount(), 0);

			assert.deepEqual(res.locals, {});
		});
	}
});

// Require recent authentication for sensitive operations.
test("rejects outdated authentication sessions", async (t) => {
	const { req, res, next } = createContext(t);

	t.mock.method(firebaseAdminAuth, "verifyIdToken", async () =>
		createDecodedToken({
			auth_time: Math.floor(Date.now() / 1000) - 600,
		}),
	);

	await assert.rejects(
		() => requireRecentAuth(req, res, next),

		{
			status: 403,
			message: "Recent authentication required",
		},
	);

	assert.equal(next.mock.callCount(), 0);

	assert.deepEqual(res.locals, {});
});

// Accept recent authentication without provisioning an account.
test("accepts recent authentication without an account lookup", async (t) => {
	const { req, res, next } = createContext(t);

	const lookup = mockAccountLookup(t, async () => {
		throw new Error("Account lookup must not run");
	});

	t.mock.method(firebaseAdminAuth, "verifyIdToken", async () =>
		createDecodedToken(),
	);

	await requireRecentAuth(req, res, next);

	assert.deepEqual(res.locals, {
		firebaseUid: "test-firebase-uid",
	});

	assert.equal(next.mock.callCount(), 1);

	assert.equal(lookup.mock.callCount(), 0);
});
