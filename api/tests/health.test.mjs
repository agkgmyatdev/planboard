import assert from "node:assert/strict";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";

// Use synthetic settings without accessing a real database.
Object.assign(process.env, {
	NODE_ENV: "test",
	APP_ENV: "test",
	CLIENT_URL: "http://localhost:5173",
	DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
	FIREBASE_PROJECT_ID: "demo-planboard-health-tests",
	ACCOUNT_DELETION_ENABLED: "false",
	TRUST_PROXY_HOPS: "0",
});

const { prisma } = await import("../src/lib/db/prisma.ts");

const { app } = await import("../src/app.ts");

const { stopDatabaseReadiness } = await import("../src/lib/db/readiness.ts");

let server;
let baseUrl;

// Start an isolated HTTP test server.
before(async () => {
	server = app.listen(0, "127.0.0.1");

	await once(server, "listening");

	baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Release test resources.
after(async () => {
	await stopDatabaseReadiness();

	await new Promise((resolve, reject) => {
		server.close((error) => (error ? reject(error) : resolve()));
	});
});

// Restore the Prisma proxy method after each isolated test.
function mockQuery(t, implementation) {
	const original = prisma.$queryRaw;

	const query = t.mock.fn(implementation);

	prisma.$queryRaw = query;

	t.after(() => {
		prisma.$queryRaw = original;
	});

	return query;
}

// Verify the public readiness response.
async function assertReadiness(status, expected) {
	const response = await fetch(`${baseUrl}/api/ready`);

	assert.equal(response.status, status);

	assert.equal(response.headers.get("cache-control"), "no-store");

	assert.deepEqual(await response.json(), {
		status: expected,
	});
}

// Test 1: Keep liveness independent from database availability.
test("reports liveness without querying the database", async (t) => {
	const query = mockQuery(t, async () => {
		throw new Error("private-test-marker");
	});

	const response = await fetch(`${baseUrl}/api/health`);

	assert.equal(response.status, 200);

	assert.equal(response.headers.get("cache-control"), "no-store");

	await response.json();

	assert.equal(query.mock.callCount(), 0);
});

// Test 2: Concurrent checks share a single query and its result.
test("shares readiness probes and caches successful results", async (t) => {
	const query = mockQuery(t, async (strings) => {
		assert.equal(strings.join(""), "SELECT 1");

		await delay(50);

		return [{ "?column?": 1 }];
	});

	await Promise.all(
		Array.from({ length: 10 }, () => assertReadiness(200, "ready")),
	);

	await assertReadiness(200, "ready");

	assert.equal(query.mock.callCount(), 1);
});

// Test 3: Expired healthy results must not hide database errors.
test("returns a safe non-ready response after database failure", async (t) => {
	await delay(2100);

	const query = mockQuery(t, async () => {
		throw new Error("private-test-marker");
	});

	await assertReadiness(503, "not_ready");

	await assertReadiness(503, "not_ready");

	assert.equal(query.mock.callCount(), 1);
});

// Test 4: A timed-out request must not create additional outstanding probes.
test(
	"bounds readiness responses and waits for the actual query before retrying",
	{
		timeout: 12_000,
	},
	async (t) => {
		await delay(2100);

		const release = Promise.withResolvers();

		let fail = true;

		const query = mockQuery(t, async () => {
			if (fail) return release.promise;

			return [{ "?column?": 1 }];
		});

		t.after(() => {
			release.resolve([]);
		});

		const started = performance.now();

		await assertReadiness(503, "not_ready");

		assert.ok(performance.now() - started < 4500);

		// Do not start a second query after the cached timeout expires.
		await delay(2100);

		await assertReadiness(503, "not_ready");

		assert.equal(query.mock.callCount(), 1);

		// Simulate the delayed failure and subsequent recovery.
		fail = false;

		release.reject(new Error("late-private-test-marker"));

		await delay(10);

		await assertReadiness(200, "ready");

		assert.equal(query.mock.callCount(), 2);
	},
);

// Test 5: Shutdown must drain probes and prevent new ones.
test(
	"stops new readiness probes and drains the active query",
	{
		timeout: 8000,
	},
	async (t) => {
		await delay(2100);

		const started = Promise.withResolvers();

		const release = Promise.withResolvers();

		const query = mockQuery(t, async () => {
			started.resolve();

			return release.promise;
		});

		t.after(() => {
			release.resolve([]);
		});

		const response = assertReadiness(503, "not_ready");

		await started.promise;

		let drained = false;

		const stop = stopDatabaseReadiness().then(() => {
			drained = true;
		});

		await assertReadiness(503, "not_ready");

		assert.equal(drained, false);

		assert.equal(query.mock.callCount(), 1);

		release.resolve([]);

		await Promise.all([response, stop]);

		assert.equal(drained, true);

		await assertReadiness(503, "not_ready");

		assert.equal(query.mock.callCount(), 1);
	},
);
