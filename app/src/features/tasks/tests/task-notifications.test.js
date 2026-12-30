import assert from "node:assert/strict";
import { test } from "node:test";

import { getTaskUpdateSuccessMessage } from "../task-notifications.js";

// Verify confirmed task completion.
test("announces confirmed task completion", () => {
	assert.equal(
		getTaskUpdateSuccessMessage({ status: "DONE" }, { status: "DONE" }),

		"Task completed successfully",
	);
});

// Verify confirmed task reopening.
test("announces confirmed task reopening", () => {
	assert.equal(
		getTaskUpdateSuccessMessage({ status: "TODO" }, { status: "TODO" }),

		"Task reopened successfully",
	);
});

// Trust the confirmed server result.
test("uses the confirmed server status rather than the requested status", () => {
	assert.equal(
		getTaskUpdateSuccessMessage(
			{ status: "IN_PROGRESS" },
			{ status: "DONE" },
		),

		"Task updated successfully",
	);
});

// Distinguish normal edits from checkbox status updates.
test("uses general feedback for multi-field edits", () => {
	assert.equal(
		getTaskUpdateSuccessMessage(
			{ status: "DONE" },
			{
				status: "DONE",
				title: "Private task title",
			},
		),

		"Task updated successfully",
	);
});

// Prevent private task content from appearing in notifications.
test("does not expose task titles in notifications", () => {
	assert.equal(
		getTaskUpdateSuccessMessage(
			{
				title: "Private task title",
				status: "DONE",
			},
			{
				title: "Private task title",
			},
		),

		"Task updated successfully",
	);
});

// Verify confirmed task rescheduling.
test("announces confirmed task rescheduling", () => {
    assert.equal(
        getTaskUpdateSuccessMessage(
            {
                dueDate: "2026-12-30T00:00:00.000Z",
            },
            {
                dueDate: "2026-12-30",
            },
        ),
        "Task rescheduled successfully",
    );
});

// Avoid announcing an unconfirmed deadline update.
test("uses general feedback for mismatched deadlines", () => {
    assert.equal(
        getTaskUpdateSuccessMessage(
            {
                dueDate: "2026-12-29T00:00:00.000Z",
            },
            {
                dueDate: "2026-12-30",
            },
        ),
        "Task updated successfully",
    );
});