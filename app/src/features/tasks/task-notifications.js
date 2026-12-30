import { toDateInputValue } from "../../lib/date-utils.js";

// Describe the confirmed task update without including private task content.
export function getTaskUpdateSuccessMessage(updatedTask, values) {
	// Distinguish checkbox updates from normal form edits.
	const isStatusOnlyUpdate =
		Object.keys(values).length === 1 && Object.hasOwn(values, "status");

	// Identify quick deadline updates.
	const isDeadlineOnlyUpdate =
		Object.keys(values).length === 1 && Object.hasOwn(values, "dueDate");

	// Announce a confirmed task completion.
	if (isStatusOnlyUpdate && updatedTask.status === "DONE") {
		return "Task completed successfully";
	}

	// Announce a confirmed task reopening.
	if (isStatusOnlyUpdate && updatedTask.status === "TODO") {
		return "Task reopened successfully";
	}

	// Announce the confirmed deadline update.
	if (
		isDeadlineOnlyUpdate &&
		values.dueDate &&
		toDateInputValue(updatedTask.dueDate) === values.dueDate
	) {
		return "Task rescheduled successfully";
	}

	// Use general feedback for other task updates.
	return "Task updated successfully";
}
