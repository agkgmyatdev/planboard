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

// Default task sorting method
export const DEFAULT_TASK_SORT = "newest";

// Available task sorting options
export const TASK_SORT_OPTIONS = [
    { value: DEFAULT_TASK_SORT, label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "dueDate", label: "Due date" },
    { value: "priority", label: "Highest priority" },
    { value: "title", label: "Title A-Z" },
];

// Numeric ranking for task priorities
export const PRIORITY_ORDER = {
    HIGH: 3,
    MEDIUM: 2,
    LOW: 1,
};

// Available deadline filter options
export const DUE_DATE_FILTER_OPTIONS = [
    { value: ALL, label: "All deadlines" },
    { value: "overdue", label: "Overdue" },
    { value: "today", label: "Due today" },
    { value: "upcoming", label: "Upcoming" },
    { value: "none", label: "No due date" },
];

// Default state for task filters and sorting
export const TASK_FILTER_DEFAULTS = {
    search: "",
    status: ALL,
    priority: ALL,
    projectId: ALL,
    dueDate: ALL,
    sortBy: DEFAULT_TASK_SORT,
}
