import assert from "node:assert/strict";
import { test } from "node:test";

import { getSafeAvatarUrl } from "../safe-avatar-url.js";
import { buildChartCss } from "../chart-css.js";

// Verify supported Google avatar URLs.
test("accepts expected HTTPS avatar URLs", () => {
	const url = "https://lh3.googleusercontent.com/photo";

	assert.equal(getSafeAvatarUrl(url), url);
});

// Reject unsafe avatar URLs.
test("rejects unsafe or unexpected avatar URLs", () => {
	for (const value of [
		null,
		"",
		"invalid",
		"http://lh3.googleusercontent.com/photo",
		"javascript:alert(1)",
		"data:image/svg+xml;base64,AAAA",
		"https://example.com/photo",
		"https://lh3.googleusercontent.com.example.com/photo",
		"https://user:password@lh3.googleusercontent.com/photo",
		"https://lh3.googleusercontent.com:8443/photo",
	]) {
		assert.equal(getSafeAvatarUrl(value), undefined);
	}
});

// Preserve chart colors and theme overrides.
test("preserves chart color tokens and theme overrides", () => {
	const css = buildChartCss("chart-_r_0_", {
		todo: {
			color: "var(--task-todo)",
		},

		done: {
			theme: {
				light: "#123456",
				dark: "#abcdef",
			},
		},
	});

	assert.match(css, /--color-todo: var\(--task-todo\);/);

	assert.match(css, /--color-done: #123456;/);

	assert.match(css, /\.dark \[data-chart="chart-_r_0_"\]/);

	assert.match(css, /--color-done: #abcdef;/);
});

// Reject unsafe chart identifiers and declarations.
test("rejects unsafe chart identifiers and declarations", () => {
	assert.equal(buildChartCss('chart"] {}', {}), "");

	for (const color of [
		"red; background: url(https://example.com)",
		"</style>",
		"url(https://example.com)",
	]) {
		assert.equal(
			buildChartCss("chart-safe", {
				todo: { color },
			}),
			"",
		);
	}

	assert.equal(
		buildChartCss("chart-safe", {
			"bad;key": {
				color: "#fff",
			},
		}),
		"",
	);
});
