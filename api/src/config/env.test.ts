import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

// Never use real environment credentials in these tests.
const fixture = {
	NODE_ENV: "test",
	APP_ENV: "test",
	CLIENT_URL: "http://localhost:5173",
	DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
	FIREBASE_PROJECT_ID: "demo-planboard-env-tests",
	TRUST_PROXY_HOPS: "0",
	ACCOUNT_DELETION_ENABLED: "false",
};

// Configure the test environment before importing application modules.
Object.assign(process.env, fixture);

const { parseEnv } = await import("./env.js");
const { app } = await import("../app.js");

// Test 1: Confirm safe default configuration.
test("defaults to no trusted proxies and disabled deletion", () => {
	const {
		TRUST_PROXY_HOPS: _hops,
		ACCOUNT_DELETION_ENABLED: _deletion,
		...input
	} = fixture;

	const env = parseEnv(input);

	assert.equal(env.TRUST_PROXY_HOPS, 0);

	assert.equal(env.ACCOUNT_DELETION_ENABLED, false);

	assert.equal(app.get("trust proxy"), false);
});

// Test 2: Reject unsafe frontend origins.
test("normalizes valid origins and rejects unsafe origins", () => {
	assert.equal(
		parseEnv({
			...fixture,
			CLIENT_URL: "https://app.example.com/",
		}).CLIENT_URL,
		"https://app.example.com",
	);

	for (const url of [
		"not-a-url",
		"ftp://example.com",
		"https://example.com/path",
		"https://example.com/?a=1",
		"https://example.com/#hash",
		"https://user:password@example.com",
	]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					CLIENT_URL: url,
				}),
			/CLIENT_URL/,
		);
	}
});

// Test 3: Require HTTPS for staging and production deployments.
test("requires HTTPS origins in deployed environments", () => {
	for (const appEnv of ["staging", "production"]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					NODE_ENV: "production",
					APP_ENV: appEnv,
				}),
			/CLIENT_URL/,
		);

		assert.equal(
			parseEnv({
				...fixture,
				NODE_ENV: "production",
				APP_ENV: appEnv,
				CLIENT_URL: "https://app.example.com",
			}).CLIENT_URL,
			"https://app.example.com",
		);
	}
});

// Test 4: Reject invalid database URLs without exposing secrets.
test("rejects invalid database URLs without exposing secrets", () => {
	for (const url of [
		"",
		"mysql://user:secret-marker@localhost/test",
		"secret-marker",
	]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					DATABASE_URL: url,
				}),

			(error: unknown) =>
				error instanceof Error &&
				error.message.includes("DATABASE_URL") &&
				!error.message.includes("secret-marker"),
		);
	}
});

// Test 5: Reject invalid proxy hop counts.
test("accepts only supported proxy hop counts", () => {
	assert.equal(
		parseEnv({
			...fixture,
			TRUST_PROXY_HOPS: "1",
		}).TRUST_PROXY_HOPS,
		1,
	);

	for (const hops of ["true", "-1", "1.5", "11", ""]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					TRUST_PROXY_HOPS: hops,
				}),
			/TRUST_PROXY_HOPS/,
		);
	}
});

// Test 6: Reject invalid port numbers.
test("rejects invalid port numbers", () => {
	for (const port of ["0", "65536", "abc", "3.5"]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					PORT: port,
				}),
			/PORT/,
		);
	}
});

// Test 7: Validate explicit account deletion settings.
test("accepts only supported account deletion settings", () => {
	assert.equal(
		parseEnv({
			...fixture,
			ACCOUNT_DELETION_ENABLED: "true",
		}).ACCOUNT_DELETION_ENABLED,
		true,
	);

	assert.equal(
		parseEnv({
			...fixture,
			ACCOUNT_DELETION_ENABLED: "false",
		}).ACCOUNT_DELETION_ENABLED,
		false,
	);

	assert.throws(
		() =>
			parseEnv({
				...fixture,
				ACCOUNT_DELETION_ENABLED: "yes",
			}),
		/ACCOUNT_DELETION_ENABLED/,
	);
});

// Test 8: Verify safe connection pool defaults.
test("defaults to bounded database pool settings", () => {
	const env = parseEnv(fixture);

	assert.equal(env.DB_POOL_MAX, 5);

	assert.equal(env.DB_CONNECTION_TIMEOUT_MS, 10_000);

	assert.equal(env.DB_IDLE_TIMEOUT_MS, 30_000);
});

// Test 9: Accept explicit pool configuration and boundary values.
test("accepts supported database pool settings", () => {
	for (const [max, connection, idle] of [
		["1", "1000", "1000"],
		["20", "30000", "120000"],
		["8", "8000", "20000"],
	]) {
		const env = parseEnv({
			...fixture,

			DB_POOL_MAX: max,

			DB_CONNECTION_TIMEOUT_MS: connection,

			DB_IDLE_TIMEOUT_MS: idle,
		});

		assert.equal(env.DB_POOL_MAX, Number(max));

		assert.equal(env.DB_CONNECTION_TIMEOUT_MS, Number(connection));

		assert.equal(env.DB_IDLE_TIMEOUT_MS, Number(idle));
	}
});

// Test 10: Reject malformed and excessive pool settings.
test("rejects invalid database pool settings without exposing values", () => {
	const cases: Array<[string, string[]]> = [
		["DB_POOL_MAX", ["0", "21"]],

		["DB_CONNECTION_TIMEOUT_MS", ["0", "999", "30001"]],

		["DB_IDLE_TIMEOUT_MS", ["0", "999", "120001"]],
	];

	for (const [field, invalidValues] of cases) {
		for (const value of [
			...invalidValues,
			"",
			"-1",
			"1.5",
			" 5 ",
			"1e3",
			"Infinity",
			"secret-marker",
		]) {
			assert.throws(
				() =>
					parseEnv({
						...fixture,
						[field]: value,
					}),

				(error: unknown) =>
					error instanceof Error &&
					error.message.includes(field) &&
					!error.message.includes("secret-marker"),
			);
		}
	}
});

// Test 11: Verify actual HTTP CORS response headers.
test("allows only the configured frontend origin", async (t) => {
	const server = app.listen(0, "127.0.0.1");

	await once(server, "listening");

	// Close the temporary test server after the test.
	t.after(async () => {
		await new Promise<void>((resolve, reject) =>
			server.close((error) => (error ? reject(error) : resolve())),
		);
	});

	const address = server.address();

	assert.ok(address && typeof address !== "string");

	const url = `http://127.0.0.1:${address.port}/api/health`;

	for (const origin of [fixture.CLIENT_URL, "https://other.example.com"]) {
		const response = await fetch(url, {
			headers: {
				Origin: origin,
			},
		});

		assert.equal(response.status, 200);

		assert.equal(
			response.headers.get("access-control-allow-origin"),
			origin === fixture.CLIENT_URL ? origin : null,
		);

		await response.text();
	}
});

// Test 12: Accept valid runtime and deployment combinations.
test("accepts supported application environments", () => {
	const cases = [
		["development", "development"],
		["test", "test"],
		["staging", "production"],
		["production", "production"],
	] as const;

	for (const [appEnv, nodeEnv] of cases) {
		const env = parseEnv({
			...fixture,

			APP_ENV: appEnv,

			NODE_ENV: nodeEnv,

			CLIENT_URL:
				nodeEnv === "production"
					? "https://app.example.com"
					: fixture.CLIENT_URL,
		});

		assert.equal(env.APP_ENV, appEnv);

		assert.equal(env.NODE_ENV, nodeEnv);
	}
});

// Test 13: Reject mismatched runtime and deployment environments.
test("rejects inconsistent application environments", () => {
	const appEnvironments = [
		"development",
		"test",
		"staging",
		"production",
	] as const;

	const nodeEnvironments = ["development", "test", "production"] as const;

	for (const appEnv of appEnvironments) {
		const expectedRuntime = appEnv === "staging" ? "production" : appEnv;

		for (const nodeEnv of nodeEnvironments) {
			// Skip valid environment combinations.
			if (nodeEnv === expectedRuntime) {
				continue;
			}

			assert.throws(
				() =>
					parseEnv({
						...fixture,

						APP_ENV: appEnv,

						NODE_ENV: nodeEnv,

						CLIENT_URL: "https://app.example.com",
					}),

				/NODE_ENV/,
			);
		}
	}
});

// Test 14: Require an explicit deployment environment.
test("rejects a missing application environment", () => {
	const { APP_ENV: _appEnv, ...input } = fixture;

	assert.throws(() => parseEnv(input), /APP_ENV/);
});

// Test 15: Reject unsupported deployment environment values.
test("rejects invalid application environments", () => {
	for (const appEnv of [
		"",
		"dev",
		"prod",
		"preview",
		"unknown",
		"Production",
		" production ",
	]) {
		assert.throws(
			() =>
				parseEnv({
					...fixture,
					APP_ENV: appEnv,
				}),

			/APP_ENV/,
		);
	}
});
