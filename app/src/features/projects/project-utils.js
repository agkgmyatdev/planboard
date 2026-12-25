// Calculate project statistics without allocating separate task arrays.
export function getProjectStatsById(projects, tasks) {
	const statsByProject = new Map();

	// Keep unavailable task data distinct from an empty task collection.
	if (!Array.isArray(tasks)) {
		return statsByProject;
	}

	// Initialize every project, including those without tasks.
	for (const project of projects) {
		statsByProject.set(project.id, {
			totalTasks: 0,

			completedTasks: 0,

			remainingTasks: 0,

			percentage: 0,

			hasInProgressTasks: false,
		});
	}

	// Count each assigned task in a single pass.
	for (const task of tasks) {
		const stats = statsByProject.get(task.projectId);

		// Ignore unassigned tasks and unavailable projects.
		if (!stats) continue;

		stats.totalTasks += 1;

		if (task.status === "DONE") {
			stats.completedTasks += 1;
		} else if (task.status === "IN_PROGRESS") {
			stats.hasInProgressTasks = true;
		}
	}

	// Finalize completion statistics for each project.
	for (const stats of statsByProject.values()) {
		stats.remainingTasks = stats.totalTasks - stats.completedTasks;

		stats.percentage =
			stats.totalTasks === 0
				? 0
				: Math.floor((stats.completedTasks / stats.totalTasks) * 100);
	}

	return statsByProject;
}

// Derive the project status from task statistics.
export function getProjectStatus(stats) {
	// Keep unavailable statistics separate from empty projects.
	if (!stats) return "unknown";

	// Identify projects without assigned tasks.
	if (stats.totalTasks === 0) return "empty";

	// Identify fully completed projects.
	if (stats.completedTasks === stats.totalTasks) {
		return "completed";
	}

	// Identify projects without completed or active tasks.
	if (stats.completedTasks === 0 && !stats.hasInProgressTasks) {
		return "not-started";
	}

	// Identify projects with unfinished work in progress.
	return "in-progress";
}

// Filter projects by name, description, and derived status.
export function filterProjects(projects, filters, statsByProject) {
	// Normalize the search value.
	const search = filters.search.trim().toLowerCase();

	return projects.filter((project) => {
		// Match the project name or description.
		const matchesSearch =
			!search ||
			project.name.toLowerCase().includes(search) ||
			(project.description ?? "").toLowerCase().includes(search);

		// Resolve the current project status.
		const status = getProjectStatus(statsByProject.get(project.id));

		// Include every status when the All option is selected.
		const matchesStatus =
			filters.status === "all" || status === filters.status;

		return matchesSearch && matchesStatus;
	});
}

// Return a sorted copy of the project collection.
export function sortProjects(projects, sortBy, statsByProject) {
	// Avoid mutating the original query data.
	const sortedProjects = [...projects];

	switch (sortBy) {
		case "oldest":
			return sortedProjects.sort(
				(a, b) => new Date(a.createdAt) - new Date(b.createdAt),
			);

		case "name":
			return sortedProjects.sort((a, b) =>
				a.name.localeCompare(b.name, undefined, {
					sensitivity: "base",
				}),
			);

		case "progress":
			return sortedProjects.sort((a, b) => {
				const first = statsByProject.get(a.id);

				const second = statsByProject.get(b.id);

				// Keep unavailable statistics at the end.
				if (!first && !second) return 0;

				if (!first) return 1;

				if (!second) return -1;

				// Sort from highest to lowest completion.
				return second.percentage - first.percentage;
			});

		case "newest":
		default:
			return sortedProjects.sort(
				(a, b) => new Date(b.createdAt) - new Date(a.createdAt),
			);
	}
}
