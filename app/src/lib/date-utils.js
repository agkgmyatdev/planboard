// A calendar day expressed in milliseconds at UTC midnight.
const DAY_MS = 24 * 60 * 60 * 1000;

// Convert a local calendar day into a date input value.
export function getLocalDateInputValue(
    now = new Date(),
    offset = 0,
) {
    return toDateInputValue(
        new Date(
            Date.UTC(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + offset,
            ),
        ),
    );
}

// Reuse a formatter so task deadlines retain their UTC calendar date.
const dueDateFormatter = new Intl.DateTimeFormat("en", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

// Convert an API date into a YYYY-MM-DD input value.
export function toDateInputValue(value) {
	if (!value) return "";

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) return "";

	return date.toISOString().slice(0, 10);
}

// Format a due date without changing its stored calendar date.
export function formatDueDate(value) {
	const dateValue = toDateInputValue(value);

	if (!dateValue) return "No due date";

	return dueDateFormatter.format(new Date(dateValue));
}

// Compare the deadline against the user's local calendar day.
export function getDaysUntilDue(value, now = new Date()) {
	const dateValue = toDateInputValue(value);

	if (!dateValue) return null;

	// Convert both calendar dates to UTC midnight to avoid DST drift.
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

	const dueDate = Date.parse(`${dateValue}T00:00:00.000Z`);

	if (!Number.isFinite(today)) return null;

	return (dueDate - today) / DAY_MS;
}

// Reuse snapshots until calendar-derived values change.
export function syncCalendarSnapshot(previous, now, period) {
	const key = [
		now.getFullYear(),
		now.getMonth(),
		now.getDate(),

		...(period === undefined ? [] : [period]),

		now.getTimezoneOffset(),
	].join(":");

	return previous?.key === key ? previous : { key, now };
}
