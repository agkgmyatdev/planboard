import { z } from "zod";

// Available task statuses.
export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

// Available task priorities.
export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

// Human-readable task status options.
export const STATUS_OPTIONS = [
	{ value: "TODO", label: "Todo" },
	{ value: "IN_PROGRESS", label: "In Progress" },
	{ value: "DONE", label: "Done" },
];

// Human-readable task priority options.
export const PRIORITY_OPTIONS = [
	{ value: "LOW", label: "Low" },
	{ value: "MEDIUM", label: "Medium" },
	{ value: "HIGH", label: "High" },
];

// Shared semantic styles for task status badges.
export const STATUS_STYLES = {
	TODO: "bg-task-todo/10 text-task-todo",
	IN_PROGRESS: "bg-task-in-progress/10 text-task-in-progress",
	DONE: "bg-task-done/10 text-task-done",
};

// Shared semantic styles for task priority badges.
export const PRIORITY_STYLES = {
	LOW: "bg-priority-low/10 text-priority-low",
	MEDIUM: "bg-task-in-progress/10 text-task-in-progress",
	HIGH: "bg-task-overdue/10 text-task-overdue",
};

// Select items cannot use empty strings as values.
export const ALL = "all";

export const NO_PROJECT = "none";

// Default task sorting method.
export const DEFAULT_TASK_SORT = "newest";

// Available task sorting options.
export const TASK_SORT_OPTIONS = [
	{ value: DEFAULT_TASK_SORT, label: "Newest first" },
	{ value: "oldest", label: "Oldest first" },
	{ value: "dueDate", label: "Due date" },
	{ value: "priority", label: "Highest priority" },
	{ value: "title", label: "Title A-Z" },
];

// Numeric ranking for task priorities.
export const PRIORITY_ORDER = {
	HIGH: 3,
	MEDIUM: 2,
	LOW: 1,
};

// Available deadline filter options.
export const DUE_DATE_FILTER_OPTIONS = [
	{ value: ALL, label: "All deadlines" },
	{ value: "overdue", label: "Overdue" },
	{ value: "today", label: "Due today" },
	{ value: "upcoming", label: "Upcoming" },
	{ value: "none", label: "No due date" },
];

// Default task filter state.
export const TASK_FILTER_DEFAULTS = {
	search: "",
	status: ALL,
	priority: ALL,
	projectId: ALL,
	dueDate: ALL,
	sortBy: DEFAULT_TASK_SORT,
};

// Validate task form values before making API requests.
export const taskFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, "Task title is required")
		.max(120, "Task title must be at most 120 characters"),

	description: z
		.string()
		.trim()
		.max(1000, "Description must be at most 1000 characters"),

	status: z.enum(TASK_STATUSES, "Choose a status"),

	priority: z.enum(TASK_PRIORITIES, "Choose a priority"),

	dueDate: z.union([z.literal(""), z.iso.date()]),

	projectId: z.union([z.literal(NO_PROJECT), z.uuid()]),
});

// Default values for creating a task.
export const TASK_FORM_DEFAULT = {
	title: "",
	description: "",
	status: "TODO",
	priority: "MEDIUM",
	dueDate: "",
	projectId: NO_PROJECT,
};
