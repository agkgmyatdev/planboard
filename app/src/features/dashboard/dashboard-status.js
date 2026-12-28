import { getResourceDependencyStatus } from "../../lib/resource-status.js";

// Combine independent resource states into one dashboard announcement.
export function getDashboardStatus(projectsQuery, tasksQuery) {
	const projectStatus = getResourceDependencyStatus(
		projectsQuery,
		"project statistics",
	);

	const taskStatus = getResourceDependencyStatus(
		tasksQuery,
		"task statistics",
	);

	// Leave errors to existing alerts and omit empty messages.
	return [projectStatus.message, taskStatus.message]
		.filter(Boolean)
		.join(" ");
}
