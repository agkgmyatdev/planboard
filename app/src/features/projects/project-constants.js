// Available project status filters
export const PROJECT_STATUS_OPTIONS = [
	{ value: "all", label: "All statuses" },
	{ value: "empty", label: "No tasks" },
	{ value: "not-started", label: "Not started" },
	{ value: "in-progress", label: "In progress" },
	{ value: "completed", label: "Completed" },
];

// Available project sorting methods
export const PROJECT_SORT_OPTIONS = [
	{ value: "newest", label: "Newest first" },
	{ value: "oldest", label: "Oldest first" },
	{ value: "name", label: "Name A-Z" },
	{ value: "progress", label: "Highest progress" },
];

// Default project filter values
export const PROJECT_FILTER_DEFAULTS = {
	search: "",
	status: "all",
	sortBy: "newest",
};
