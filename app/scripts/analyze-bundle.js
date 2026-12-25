import { Buffer } from "node:buffer";

import { gzipSync } from "node:zlib";

import { build } from "vite";

// Convert bytes into decimal kilobytes.
function toKB(bytes) {
	return (bytes / 1000).toFixed(2);
}

// Resolve a dependency name from a bundled module path.
function getPackageName(id) {
	const normalized = id.replaceAll("\\", "/");

	const marker = "/node_modules/";

	const index = normalized.lastIndexOf(marker);

	// Group application and runtime modules.
	if (index === -1) {
		return "(app/runtime)";
	}

	const parts = normalized.slice(index + marker.length).split("/");

	// Support scoped and regular package names.
	return parts[0].startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

// Build using production settings without writing to dist.
const result = await build({
	mode: "production",

	configLoader: "native",

	build: {
		write: false,

		watch: null,
	},
});

// Normalize the build output into an array.
const outputs = Array.isArray(result) ? result : [result];

// Collect generated JavaScript chunks.
const chunks = outputs
	.flatMap((output) => output.output)
	.filter((file) => file.type === "chunk");

// Index chunks by their generated filenames.
const byFileName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));

// Track initial JavaScript files.
const initialFiles = new Set();

// Recursively collect static dependencies.
function collectStatic(fileName, files) {
	// Prevent duplicate counting.
	if (files.has(fileName)) return;

	const chunk = byFileName.get(fileName);

	// Ignore external or unavailable chunks.
	if (!chunk) return;

	files.add(fileName);

	// Follow every static import.
	for (const dependency of chunk.imports) {
		collectStatic(dependency, files);
	}
}

// Collect the static dependency graph of entry chunks.
for (const chunk of chunks) {
	if (chunk.isEntry) {
		collectStatic(chunk.fileName, initialFiles);
	}
}

// Measure JavaScript bytes and gzip sizes.
const rows = chunks
	.map((chunk) => ({
		chunk: chunk.fileName,

		loading: initialFiles.has(chunk.fileName) ? "initial" : "lazy",

		bytes: Buffer.byteLength(chunk.code),

		gzip: gzipSync(chunk.code).length,
	}))

	// Sort chunks from largest to smallest.
	.sort((a, b) => b.bytes - a.bytes);

// Display the generated JavaScript chunks.
console.log("\nJavaScript chunks");

console.table(
	rows.map((row) => ({
		chunk: row.chunk,

		loading: row.loading,

		kB: toKB(row.bytes),

		"gzip kB": toKB(row.gzip),
	})),
);

// Calculate the combined size of selected chunks.
function summarize(scope, selectedRows) {
	return {
		scope,

		kB: toKB(selectedRows.reduce((sum, row) => sum + row.bytes, 0)),

		"gzip kB": toKB(selectedRows.reduce((sum, row) => sum + row.gzip, 0)),
	};
}

// Measure a route and all its lazy parent layouts.
function summarizeRoute(routeName, parentLayouts = []) {
	// Include the initial entry dependencies.
	const files = new Set(initialFiles);

	// Include every lazy parent layout and the selected route.
	for (const name of [...parentLayouts, routeName]) {
		const chunk = chunks.find((chunk) => chunk.name === name);

		// Warn when an expected route chunk is unavailable.
		if (!chunk) {
			console.warn(`Chunk not found: ${name}`);

			return [];
		}

		// Collect the chunk and its static dependencies.
		collectStatic(chunk.fileName, files);
	}

	// Calculate the combined route loading size.
	return [
		summarize(
			routeName,

			rows.filter((row) => files.has(row.chunk)),
		),
	];
}

// Display the JavaScript performance baseline.
console.log("\nJavaScript baseline");

console.table([
	summarize(
		"Initial JS",

		rows.filter((row) => row.loading === "initial"),
	),

	...summarizeRoute("LoginPage"),

	...summarizeRoute("DashboardView", ["AppLayout"]),

	summarize("All JS", rows),
]);

// Estimate dependency contributions using rendered module lengths.
function reportPackages(title, selectedChunks) {
	const totals = new Map();

	// Process every selected JavaScript chunk.
	for (const chunk of selectedChunks) {
		for (const [id, module] of Object.entries(chunk.modules)) {
			// Resolve the dependency name.
			const name = getPackageName(id);

			// Retrieve the rendered module length.
			const size = module.renderedLength;

			// Accumulate module lengths by package.
			totals.set(
				name,

				(totals.get(name) ?? 0) + size,
			);
		}
	}

	console.log(`\n${title} (rendered-length estimates)`);

	// Display the twelve largest package contributions.
	console.table(
		[...totals]
			.sort((a, b) => b[1] - a[1])

			.slice(0, 12)

			.map(([name, length]) => ({
				package: name,

				"rendered kB": toKB(length),
			})),
	);
}

// Report dependencies loaded by the initial entry.
reportPackages(
	"Largest initial dependencies",

	chunks.filter((chunk) => initialFiles.has(chunk.fileName)),
);

// Report dependencies across the entire application.
reportPackages(
	"Largest dependencies across all chunks",

	chunks,
);
