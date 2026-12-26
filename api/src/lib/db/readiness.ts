import { performance } from "node:perf_hooks";

import { prisma } from "./prisma.js";

// Keep probe responses below Render's health check deadline.
const PROBE_TIMEOUT_MS = 3_000;

// Limit repeated public probes to the same database connection pool.
const RESULT_TTL_MS = 2_000;

let stopping = false;

let cached:
	| {
			ready: boolean;
			expiresAt: number;
	  }
	| undefined;

let pending:
	| {
			result: Promise<boolean>;
			settled: Promise<void>;
	  }
	| undefined;

// Share one database query across concurrent readiness requests.
function startProbe() {
	// Catch both synchronous errors and asynchronous query failures.
	const query = Promise.resolve()
		.then(() => prisma.$queryRaw`SELECT 1`)
		.then(
			() => true,
			() => false,
		);

	let timer: ReturnType<typeof setTimeout>;

	const deadline = new Promise<boolean>((resolve) => {
		timer = setTimeout(() => resolve(false), PROBE_TIMEOUT_MS);
	});

	const result = Promise.race([query, deadline]).then((ready) => {
		clearTimeout(timer);

		// Cache only the result returned to health probes, not late success.
		cached = {
			ready,
			expiresAt: performance.now() + RESULT_TTL_MS,
		};

		return ready;
	});

	// Keep the in-flight slot occupied until the actual query settles.
	const settled = query.then(async () => {
		await result;

		pending = undefined;
	});

	pending = {
		result,
		settled,
	};

	return pending;
}

// Return readiness without opening additional queries during a timeout.
export async function checkDatabaseReadiness(): Promise<boolean> {
	if (stopping) return false;

	if (pending) {
		const ready = await pending.result;

		return !stopping && ready;
	}

	if (cached && performance.now() < cached.expiresAt) {
		return cached.ready;
	}

	const ready = await startProbe().result;

	return !stopping && ready;
}

// Stop new probes and drain the real query before Prisma disconnects.
export async function stopDatabaseReadiness(): Promise<void> {
	stopping = true;

	await pending?.settled;
}
