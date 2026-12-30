import assert from "node:assert/strict";
import { test } from "node:test";

import {
	toDateInputValue,
	formatDueDate,
	getDaysUntilDue,
	syncCalendarSnapshot,
	getLocalDateInputValue,
} from "../date-utils.js";

// Test 1: Preserve UTC deadline dates.
test("preserves the UTC date of API deadlines", () => {
	const value = "2026-12-25T00:00:00.000Z";

	assert.equal(toDateInputValue(value), "2026-12-25");

	assert.equal(
		formatDueDate(value),

		new Intl.DateTimeFormat("en", {
			day: "numeric",
			month: "short",
			year: "numeric",
			timeZone: "UTC",
		}).format(new Date(value)),
	);
});

// Test 2: Handle missing and invalid dates.
test("handles missing and invalid deadlines", () => {
	for (const value of [null, undefined, "", "invalid-date"]) {
		assert.equal(toDateInputValue(value), "");

		assert.equal(formatDueDate(value), "No due date");

		assert.equal(getDaysUntilDue(value), null);
	}

	assert.equal(getDaysUntilDue("2026-12-25", new Date(NaN)), null);
});

// Test 3: Verify midnight and year transitions.
test("compares local calendar days across midnight and year boundaries", () => {
	const before = new Date(2026, 11, 31, 23, 59);

	const after = new Date(2027, 0, 1, 0, 0);

	assert.equal(getDaysUntilDue("2027-01-01", before), 1);

	assert.equal(getDaysUntilDue("2027-01-01", after), 0);

	assert.equal(getDaysUntilDue("2026-12-31", after), -1);
});

// Test 4: Verify daylight saving time boundaries.
test("counts calendar days across daylight saving boundaries", () => {
	assert.equal(getDaysUntilDue("2026-03-09", new Date(2026, 2, 8, 0)), 1);

	assert.equal(getDaysUntilDue("2026-11-02", new Date(2026, 10, 1, 0)), 1);
});

// Test 5: Preserve stable calendar snapshots.
test("reuses snapshots until the day or semantic period changes", () => {
	const morning = syncCalendarSnapshot(
		null,
		new Date(2026, 11, 25, 8),
		"morning",
	);

	assert.strictEqual(
		syncCalendarSnapshot(morning, new Date(2026, 11, 25, 11), "morning"),
		morning,
	);

	assert.notStrictEqual(
		syncCalendarSnapshot(morning, new Date(2026, 11, 25, 12), "afternoon"),
		morning,
	);

	assert.notStrictEqual(
		syncCalendarSnapshot(morning, new Date(2026, 11, 26, 8), "morning"),
		morning,
	);
});

// Test 6: Refresh snapshots when timezone offsets change.
test("refreshes snapshots after timezone offset changes", () => {
	const first = new Date(2026, 11, 25, 8);

	const second = new Date(2026, 11, 25, 8);

	first.getTimezoneOffset = () => 0;

	second.getTimezoneOffset = () => -390;

	const previous = syncCalendarSnapshot(null, first);

	assert.notStrictEqual(syncCalendarSnapshot(previous, second), previous);
});

// Test 7: Return today's local calendar date.
test("returns today's local calendar date", () => {
    const now = new Date(2026, 11, 30, 23, 59);

    assert.equal(
        getLocalDateInputValue(now),
        "2026-12-30",
    );
});

// Test 8: Return tomorrow's local calendar date.
test("returns tomorrow's local calendar date", () => {
    const now = new Date(2026, 11, 30, 12);

    assert.equal(
        getLocalDateInputValue(now, 1),
        "2026-12-31",
    );
});

// Test 9: Handle month and year boundaries.
test("handles month and year boundaries", () => {
    assert.equal(
        getLocalDateInputValue(new Date(2026, 0, 31), 1),
        "2026-02-01",
    );

    assert.equal(
        getLocalDateInputValue(new Date(2026, 11, 31), 1),
        "2027-01-01",
    );
});

// Test 10: Handle daylight saving transitions.
test("handles daylight saving transitions", () => {
    assert.equal(
        getLocalDateInputValue(new Date(2026, 2, 8), 1),
        "2026-03-09",
    );

    assert.equal(
        getLocalDateInputValue(new Date(2026, 10, 1), 1),
        "2026-11-02",
    );
});
