// Calculate overview statistics from the complete task collection.
export function getTaskOverviewStats(tasks) {
	// Keep unavailable task data distinct from an empty collection.
	if (!Array.isArray(tasks)) {
		return null;
	}

	// Initialize independent task status counters.
	const stats = {
		totalTasks: tasks.length,

		todoTasks: 0,

		inProgressTasks: 0,

		completedTasks: 0,
	};

	// Count each task according to its current status.
	for (const task of tasks) {
		switch (task.status) {
			case "TODO":
				stats.todoTasks += 1;
				break;

			case "IN_PROGRESS":
				stats.inProgressTasks += 1;
				break;

			case "DONE":
				stats.completedTasks += 1;
				break;
		}
	}

	return stats;
}
