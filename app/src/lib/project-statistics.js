// Create independent counters for a task collection.
function createCounters() {
	return {
		totalTasks: 0,
		completedTasks: 0,
		hasInProgressTasks: false,
	};
}

// Accumulate task status without modifying the task.
function countTask(counters, task) {
	counters.totalTasks += 1;

	if (task.status === "DONE") {
		counters.completedTasks += 1;
	} else if (task.status === "IN_PROGRESS") {
		counters.hasInProgressTasks = true;
	}
}

// Calculate completion statistics consistently across features.
function finalizeStats({ totalTasks, completedTasks }) {
	return {
		totalTasks,

		completedTasks,

		remainingTasks: totalTasks - completedTasks,

		percentage:
			totalTasks === 0
				? 0
				: Math.floor((completedTasks / totalTasks) * 100),
	};
}

// Calculate statistics for a single task collection.
export function getProjectTaskStats(tasks) {
	const counters = createCounters();

	for (const task of tasks) {
		countTask(counters, task);
	}

	return finalizeStats(counters);
}

// Calculate statistics for all known projects in a single task pass.
export function getProjectStatsById(projects, tasks) {
	const statsByProject = new Map();

	// Preserve unavailable data rather than reporting zero tasks.
	if (!Array.isArray(tasks)) {
		return statsByProject;
	}

	// Include projects without assigned tasks.
	for (const project of projects) {
		statsByProject.set(project.id, createCounters());
	}

	// Ignore unassigned tasks and unknown projects.
	for (const task of tasks) {
		const counters = statsByProject.get(task.projectId);

		if (counters) {
			countTask(counters, task);
		}
	}

	// Finalize each project without allocating task arrays.
	for (const [id, counters] of statsByProject) {
		statsByProject.set(id, {
			...finalizeStats(counters),

			hasInProgressTasks: counters.hasInProgressTasks,
		});
	}

	return statsByProject;
}
