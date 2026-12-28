import { z } from "zod";
import { DEFAULT_PROJECT_COLOR } from "./project-colors.js";

// Available project colors.
export const PROJECT_COLORS = [
	DEFAULT_PROJECT_COLOR,
	"#10b981",
	"#f59e0b",
	"#ef4444",
	"#3b82f6",
	"#ec4899",
];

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

// Validate project form values
export const projectFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Name must be at least 1 character")
		.max(80, "Name must be at most 80 characters"),

	description: z
		.string()
		.trim()
		.max(500, "Description must be at most 500 characters"),

	color: z.enum(PROJECT_COLORS, "Pick a color"),
});
