import { getDaysUntilDue } from "../../lib/date-utils.js";
import { sortTasks } from "../tasks/task-utils.js";

// Group tasks for the Today planner.
export function getTodayTaskGroups(tasks, now = new Date()) {
	const overdue = [];
	const today = [];
	const completed = [];

	// Process every task in the workspace.
	for (const task of tasks) {
		const daysUntilDue = getDaysUntilDue(task.dueDate, now);

		// Exclude tasks without a valid deadline.
		if (daysUntilDue === null) continue;

		// Include completed tasks scheduled for today.
		if (task.status === "DONE") {
			if (daysUntilDue === 0) {
				completed.push(task);
			}

			continue;
		}

		// Group incomplete tasks by deadline.
		if (daysUntilDue < 0) {
			overdue.push(task);
		} else if (daysUntilDue === 0) {
			today.push(task);
		}
	}

	// Return groups in their preferred display order.
	return {
		overdue: sortTasks(overdue, "dueDate"),
		today: sortTasks(today, "priority"),
		completed,
	};
}
