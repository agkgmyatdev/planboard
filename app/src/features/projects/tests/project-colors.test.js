import assert from "node:assert/strict";
import { test } from "node:test";

import { DEFAULT_PROJECT_COLOR, getProjectColor } from "../project-colors.js";

import { PROJECT_COLORS } from "../project-config.js";

// Preserve valid project colors.
test("preserves valid project colors and the default palette", () => {
	assert.equal(PROJECT_COLORS[0], DEFAULT_PROJECT_COLOR);

	for (const color of [...PROJECT_COLORS, "#AABBCC", "#123456"]) {
		assert.equal(getProjectColor(color), color);
	}
});

// Reject unsupported color values.
test("rejects malformed project colors", () => {
	for (const color of [
		null,
		undefined,
		123,
		[],
		{},
		"",
		"red",
		"#fff",
		"#12345678",
		"#nothex",
		"#123456\n",
		"url(https://example.com)",
	]) {
		assert.equal(getProjectColor(color), undefined);
	}
});

// Preserve both default and neutral color fallbacks.
test("supports both default and neutral color fallbacks", () => {
	assert.equal(
		getProjectColor(null) ?? DEFAULT_PROJECT_COLOR,
		DEFAULT_PROJECT_COLOR,
	);

	assert.equal(getProjectColor(undefined), undefined);
});
