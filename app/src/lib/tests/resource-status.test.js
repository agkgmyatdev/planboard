import assert from "node:assert/strict";
import { test } from "node:test";

import {
	getResourceListStatus,
	getResourceDependencyStatus,
} from "../resource-status.js";

// Verify initial loading announcements.
test("announces initial resource loading", () => {
	assert.deepEqual(getResourceListStatus({ isPending: true }, "tasks", 0), {
		message: "Loading tasks...",
		visible: false,
	});
});

// Distinguish paused requests from active loading.
test("distinguishes paused loading from active loading", () => {
	assert.equal(
		getResourceListStatus(
			{
				isPending: true,
				fetchStatus: "paused",
			},
			"projects",
			0,
		).message,
		"Waiting for a connection to load projects...",
	);
});

// Preserve empty and filtered resource counts.
test("preserves empty and filtered result counts", () => {
	for (const [data, count] of [
		[[], 0],
		[[{}, {}], 0],
		[[{}, {}], 1],
	]) {
		assert.deepEqual(getResourceListStatus({ data }, "tasks", count), {
			message: `Showing ${count} of ${data.length} tasks`,
			visible: true,
		});
	}
});

// Preserve cached results while distinguishing recovery.
test("retains cached counts and announces recovery with unchanged counts", () => {
	const data = [{}];

	assert.equal(
		getResourceListStatus(
			{
				data,
				isError: true,
			},
			"projects",
			1,
		).message,
		"Showing 1 of 1 projects (cached)",
	);

	assert.equal(
		getResourceListStatus(
			{
				data,
				isFetching: true,
			},
			"projects",
			1,
		).message,
		"Showing 1 of 1 projects",
	);
});

// Prevent duplicate error announcements and raw error exposure.
test("leaves blocking errors to the error announcement", () => {
	assert.deepEqual(
		getResourceListStatus(
			{
				isError: true,
				error: new Error("private"),
			},
			"tasks",
			0,
		),
		{
			message: "",
			visible: false,
		},
	);
});

// Announce independent resource loading and completion.
test("announces supporting resource loading and completion", () => {
	assert.deepEqual(
		getResourceDependencyStatus({ isPending: true }, "projects"),
		{
			message: "Loading projects...",
			visible: true,
		},
	);

	assert.deepEqual(getResourceDependencyStatus({ data: [] }, "projects"), {
		message: "Loaded projects.",
		visible: false,
	});
});

// Suppress irrelevant and failed supporting announcements.
test("suppresses disabled and failed supporting resource announcements", () => {
	for (const [query, enabled] of [
		[{ isPending: true }, false],
		[{ isError: true }, true],
	]) {
		assert.deepEqual(
			getResourceDependencyStatus(query, "project statistics", enabled),
			{
				message: "",
				visible: false,
			},
		);
	}
});
