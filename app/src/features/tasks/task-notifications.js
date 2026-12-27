// Describe the confirmed task update without including private task content.
export function getTaskUpdateSuccessMessage(updatedTask, values) {
	// Distinguish checkbox updates from normal form edits.
	const isStatusOnlyUpdate =
		Object.keys(values).length === 1 && Object.hasOwn(values, "status");

	// Announce a confirmed task completion.
	if (isStatusOnlyUpdate && updatedTask.status === "DONE") {
		return "Task completed successfully";
	}

	// Announce a confirmed task reopening.
	if (isStatusOnlyUpdate && updatedTask.status === "TODO") {
		return "Task reopened successfully";
	}

	// Use general feedback for other task updates.
	return "Task updated successfully";
}
