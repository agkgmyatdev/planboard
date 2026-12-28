import { performance } from "node:perf_hooks";

const baseUrl = "http://127.0.0.1:4000";
const samples = 5;
const timeoutMs = 20_000;

// Read an optional Firebase token from standard input.
let token = "";

if (!process.stdin.isTTY) {
	process.stdin.setEncoding("utf8");

	for await (const chunk of process.stdin) {
		token += chunk;
	}

	token = token.trim();
}

// Keep authenticated measurements optional.
const endpoints = [
	{ path: "/api/health", authenticated: false },
	{ path: "/api/ready", authenticated: false },
];

if (token) {
	endpoints.push(
		{ path: "/api/auth/me", authenticated: true },
		{ path: "/api/projects", authenticated: true },
		{ path: "/api/tasks", authenticated: true },
	);
}

// Measure the complete HTTP response without logging its contents.
async function measure(endpoint) {
	const startedAt = performance.now();

	const response = await fetch(baseUrl + endpoint.path, {
		headers: endpoint.authenticated
			? { Authorization: `Bearer ${token}` }
			: {},
		redirect: "error",
		signal: AbortSignal.timeout(timeoutMs),
	});

	await response.arrayBuffer();

	if (response.status !== 200) {
		throw new Error(`HTTP ${response.status}`);
	}

	return performance.now() - startedAt;
}

// Run sequential requests to avoid artificial concurrency.
async function benchmark(endpoint) {
	// Exclude the warm-up request from the measured samples.
	await measure(endpoint);

	const durations = [];

	for (let index = 0; index < samples; index++) {
		durations.push(await measure(endpoint));
	}

	durations.sort((a, b) => a - b);

	return {
		endpoint: endpoint.path,
		samples,
		"min (ms)": Math.round(durations[0]),
		"median (ms)": Math.round(durations[Math.floor(samples / 2)]),
		"max (ms)": Math.round(durations.at(-1)),
	};
}

const results = [];

for (const endpoint of endpoints) {
	try {
		results.push(await benchmark(endpoint));
	} catch {
		// Never print raw exceptions, credentials, or response bodies.
		console.error(`Benchmark failed: ${endpoint.path}`);

		process.exitCode = 1;
	}
}

console.table(results);
