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

// Calculate completion progress for tasks due today.
export function getTodayCompletionStats(groups) {
	// Preserve unavailable data instead of reporting zero.
	if (!groups) return null;

	// Count incomplete and completed tasks due today.
	const remainingTasks = groups.today.length;

	const completedTasks = groups.completed.length;

	// Exclude previously due and future tasks.
	const totalTasks = remainingTasks + completedTasks;

	// Prevent division by zero for an empty schedule.
	const percentage =
		totalTasks === 0 ? 0 : Math.floor((completedTasks / totalTasks) * 100);

	// Identify whether today's schedule is fully completed.
	const isComplete = totalTasks > 0 && completedTasks === totalTasks;

	return {
		totalTasks,
		completedTasks,
		remainingTasks,
		percentage,
		isComplete,
	};
}
