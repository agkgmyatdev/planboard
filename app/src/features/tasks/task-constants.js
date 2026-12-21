export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];
export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export const STATUS_OPTIONS = [
	{ value: "TODO", label: "Todo" },
	{ value: "IN_PROGRESS", label: "In Progress" },
	{ value: "DONE", label: "Done" },
];

export const PRIORITY_OPTIONS = [
	{ value: "LOW", label: "Low" },
	{ value: "MEDIUM", label: "Medium" },
	{ value: "HIGH", label: "High" },
];

// The Badge style for each priority
export const PRIORITY_BADGE = {
	LOW: "outline",
	MEDIUM: "secondary",
	HIGH: "destructive",
};

// Select items cannot use "" as a value, so these stand for "nothing chosen"
export const ALL = "all";
export const NO_PROJECT = "none";

// Default state for all task filters
export const TASK_FILTER_DEFAULTS = {
    search: "",
    status: ALL,
    priority: ALL,
    projectId: ALL,
}
