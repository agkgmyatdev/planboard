import { PROJECT_FILTER_DEFAULTS } from "./project-constants.js";

// Derive the project status from task statistics
export function getProjectStatus(stats) {
	// Keep unavailable statistics separate from empty projects
	if (!stats) return "unknown";

	// Identify projects without assigned tasks
	if (stats.totalTasks === 0) return "empty";

	// Identify fully completed projects
	if (stats.completedTasks === stats.totalTasks) {
		return "completed";
	}

	// Identify projects without completed or active tasks
	if (stats.completedTasks === 0 && !stats.hasInProgressTasks) {
		return "not-started";
	}

	// Identify projects with unfinished work in progress
	return "in-progress";
}

// Filter projects by name, description, and derived status
export function filterProjects(projects, filters, statsByProject) {
	// Normalize the search value
	const search = filters.search.trim().toLowerCase();

	return projects.filter((project) => {
		// Match the project name or description
		const matchesSearch =
			!search ||
			project.name.toLowerCase().includes(search) ||
			(project.description ?? "").toLowerCase().includes(search);

		// Resolve the current project status
		const status = getProjectStatus(statsByProject.get(project.id));

		// Include every status when the All option is selected
		const matchesStatus =
			filters.status === "all" || status === filters.status;

		return matchesSearch && matchesStatus;
	});
}

// Return a sorted copy of the project collection
export function sortProjects(projects, sortBy, statsByProject) {
	// Avoid mutating the original query data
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

				// Keep unavailable statistics at the end
				if (!first && !second) return 0;
				if (!first) return 1;
				if (!second) return -1;

				// Sort from highest to lowest completion
				return second.percentage - first.percentage;
			});

		case "newest":
		default:
			return sortedProjects.sort(
				(a, b) => new Date(b.createdAt) - new Date(a.createdAt),
			);
	}
}

// Check whether any project filter has changed
export function hasActiveProjectFilters(filters) {
	return Object.keys(PROJECT_FILTER_DEFAULTS).some(
		(key) => filters[key] !== PROJECT_FILTER_DEFAULTS[key],
	);
}
