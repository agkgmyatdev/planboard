import { getTaskDueDateInfo } from "../tasks/task-utils.js";

import {
	getProjectTaskStats,
	getProjectStatsById,
} from "../../lib/project-statistics.js";

import { sortProjects } from "../projects/project-utils.js";

// Calculate dashboard statistics from the current task collection.
export function getDashboardTaskStats(tasks, now = new Date()) {
	// Reuse the existing task completion calculation.
	const { totalTasks, completedTasks, remainingTasks, percentage } =
		getProjectTaskStats(tasks);

	// Initialize task status and deadline counters.
	let todoTasks = 0;
	let inProgressTasks = 0;
	let overdueTasks = 0;
	let dueTodayTasks = 0;

	// Process every task in the workspace.
	for (const task of tasks) {
		// Count tasks that have not started.
		if (task.status === "TODO") {
			todoTasks += 1;
		}

		// Count tasks currently in progress.
		if (task.status === "IN_PROGRESS") {
			inProgressTasks += 1;
		}

		// Resolve the task deadline information.
		const dueDateInfo = getTaskDueDateInfo(task, now);

		// Count incomplete tasks past their deadline.
		if (dueDateInfo.type === "overdue") {
			overdueTasks += 1;
		}

		// Count incomplete tasks due today.
		if (dueDateInfo.type === "today") {
			dueTodayTasks += 1;
		}
	}

	// Return the calculated dashboard statistics.
	return {
		totalTasks,
		todoTasks,
		inProgressTasks,
		completedTasks,
		remainingTasks,
		overdueTasks,
		dueTodayTasks,
		percentage,
	};
}

// Generate a greeting based on the user's local time.
export function getDashboardGreeting(now = new Date()) {
	// Retrieve the current local hour.
	const hour = now.getHours();

	// Display a morning greeting before noon.
	if (hour < 12) {
		return "Good morning";
	}

	// Display an afternoon greeting before evening.
	if (hour < 18) {
		return "Good afternoon";
	}

	// Display an evening greeting.
	return "Good evening";
}

// Reuse the clock snapshot while dashboard time-dependent values are unchanged.
export function syncDashboardClock(previous, now) {
	// Track the local calendar date, greeting period, and timezone offset.
	const key = [
		now.getFullYear(),

		now.getMonth(),

		now.getDate(),

		getDashboardGreeting(now),

		now.getTimezoneOffset(),
	].join(":");

	// Preserve the previous state reference when nothing visible changes.
	if (previous?.key === key) {
		return previous;
	}

	// Publish a fresh snapshot only when needed.
	return {
		key,
		now,
	};
}

// Calculate completion statistics for dashboard projects.
export function getDashboardProjectProgress(projects, tasks) {
    // Keep unavailable task data distinct from empty projects.
    if (!Array.isArray(tasks)) {
        return [];
    }

    const statsByProject = getProjectStatsById(
        projects,
        tasks,
    );

    const sortedProjects = sortProjects(
        projects,
        "newest",
    );

    return sortedProjects.map((project) => {
        // Preserve the existing dashboard statistics shape.
        const {
            totalTasks,
            completedTasks,
            remainingTasks,
            percentage,
        } = statsByProject.get(project.id);

        return {
            project,

            stats: {
                totalTasks,
                completedTasks,
                remainingTasks,
                percentage,
            },
        };
    });
}

// Group incomplete tasks by their deadline.
export function getDashboardDeadlineGroups(tasks, now = new Date()) {
	// Initialize deadline groups.
	const groups = {
		overdue: [],
		today: [],
		upcoming: [],
	};

	// Process every task in the workspace.
	for (const task of tasks) {
		// Reuse the existing deadline calculation.
		const deadline = getTaskDueDateInfo(task, now);

		// Skip completed tasks and tasks without deadlines.
		if (deadline.daysUntilDue === null) {
			continue;
		}

		// Store the task with its calculated deadline.
		const item = {
			task,
			deadline,
		};

		// Group overdue tasks.
		if (deadline.daysUntilDue < 0) {
			groups.overdue.push(item);
		}

		// Group tasks due today.
		else if (deadline.daysUntilDue === 0) {
			groups.today.push(item);
		}

		// Include tasks due within the next seven days.
		else if (deadline.daysUntilDue <= 7) {
			groups.upcoming.push(item);
		}
	}

	// Sort every group by the earliest deadline.
	for (const items of Object.values(groups)) {
		items.sort((a, b) => a.deadline.daysUntilDue - b.deadline.daysUntilDue);
	}

	// Return the grouped deadline tasks.
	return groups;
}
