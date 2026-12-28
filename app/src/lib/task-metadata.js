// Define task status presentation in one place.
const statusDefinitions = [
	{
		value: "TODO",
		label: "Todo",
		style: "bg-task-todo/10 text-task-todo",
		chartKey: "todo",
		chartColor: "var(--task-todo)",
	},
	{
		value: "IN_PROGRESS",
		label: "In Progress",
		style: "bg-task-in-progress/10 text-task-in-progress",
		chartKey: "in-progress",
		chartColor: "var(--task-in-progress)",
	},
	{
		value: "DONE",
		label: "Done",
		style: "bg-task-done/10 text-task-done",
		chartKey: "done",
		chartColor: "var(--task-done)",
	},
];

// Define task priority presentation and sorting ranks.
const priorityDefinitions = [
	{
		value: "LOW",
		label: "Low",
		style: "bg-priority-low/10 text-priority-low",
		rank: 1,
	},
	{
		value: "MEDIUM",
		label: "Medium",
		style: "bg-task-in-progress/10 text-task-in-progress",
		rank: 2,
	},
	{
		value: "HIGH",
		label: "High",
		style: "bg-task-overdue/10 text-task-overdue",
		rank: 3,
	},
];

// Derive the API-compatible enum values.
export const TASK_STATUSES = statusDefinitions.map(({ value }) => value);

export const TASK_PRIORITIES = priorityDefinitions.map(({ value }) => value);

// Derive select options from the same definitions.
export const STATUS_OPTIONS = statusDefinitions.map(({ value, label }) => ({
	value,
	label,
}));

export const PRIORITY_OPTIONS = priorityDefinitions.map(({ value, label }) => ({
	value,
	label,
}));

// Derive badge styles using complete Tailwind class names.
export const STATUS_STYLES = Object.fromEntries(
	statusDefinitions.map(({ value, style }) => [value, style]),
);

export const PRIORITY_STYLES = Object.fromEntries(
	priorityDefinitions.map(({ value, style }) => [value, style]),
);

// Derive priority order for task sorting.
export const PRIORITY_ORDER = Object.fromEntries(
    priorityDefinitions.map(
        ({ value, rank }) => [value, rank],
    ),
);

// Derive dashboard chart labels and CSS color tokens.
export const TASK_STATUS_CHART_CONFIG = Object.fromEntries(
    statusDefinitions.map(
        ({ chartKey, label, chartColor }) => [
            chartKey,
            {
                label,
                color: chartColor,
            },
        ],
    ),
);