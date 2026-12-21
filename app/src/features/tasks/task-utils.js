import { ALL, NO_PROJECT, TASK_FILTER_DEFAULTS } from "./task-constants";
import { TASK_FORM_DEFAULT } from "./task-schema";

// Number of milliseconds in a calendar day
const DAY_MS = 24 * 60 * 60 * 1000;

// Return the readable label for an enum value
export function getOptionLabel(options, value) {
	const option = options.find((item) => item.value === value);

	return option?.label ?? value;
}

// Convert an API date into a date input value
export function toDateInputValue(value) {
	if (!value) return "";

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";

	return date.toISOString().slice(0, 10);
}

// Format a due date for display on task cards
export function formatDueDate(value) {
	const dateValue = toDateInputValue(value);

	if (!dateValue) return "No due date";

	return new Intl.DateTimeFormat("en", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(dateValue));
}

// Calculate the number of calendar days until a deadline
export function getDaysUntilDue(value, now = new Date()) {
	// Normalize the API date to YYYY-MM-DD
	const dateValue = toDateInputValue(value);
	// Return null when no valid deadline exists
	if (!dateValue) return null;

	// Represent the user's local calendar date at UTC midnight
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

	// Represent the deadline at UTC midnight
	const dueDate = Date.parse(`${dateValue}T00:00:00.000Z`);

	// Return the difference in calendar days
	return (dueDate - today) / DAY_MS;
}

// Resolve the display information for a task deadline
export function getTaskDueDateInfo(task, now = new Date()) {
	// Completed tasks should not display deadline warnings
	if (task.status === "DONE") {
		return {
			type: "completed",
			label: "Completed",
			daysUntilDue: null,
		};
	}
	// Calculate the remaining calendar days
	const daysUntilDue = getDaysUntilDue(task.dueDate, now);
	// Handle tasks without a valid deadline
	if (daysUntilDue === null) {
		return {
			type: "none",
			label: "No due date",
			daysUntilDue: null,
		};
	}
	// Identify incomplete tasks past their deadline
	if (daysUntilDue < 0) {
		const overdueDays = Math.abs(daysUntilDue);

		return {
			type: "overdue",
			label: `${overdueDays} ${
				overdueDays === 1 ? "day" : "days"
			} overdue`,
			daysUntilDue,
		};
	}
	// Identify tasks that are due today
	if (daysUntilDue === 0) {
		return {
			type: "today",
			label: "Due today",
			daysUntilDue,
		};
	}
	// Identify tasks that are due tomorrow
	if (daysUntilDue === 1) {
		return {
			type: "tomorrow",
			label: "Due tomorrow",
			daysUntilDue,
		};
	}
	// Display the remaining days for future deadlines
	return {
		type: "upcoming",
		label: `Due in ${daysUntilDue} days`,
		daysUntilDue,
	};
}

// Check whether an incomplete task is overdue
export function isTaskOverdue(task, now = new Date()) {
    return getTaskDueDateInfo(task, now).type === "overdue";
}

// Prepare default values for create and edit forms
export function getTaskFormValues(task) {
	if (!task) return { ...TASK_FORM_DEFAULT };

	return {
		title: task.title,
		description: task.description ?? "",
		status: task.status,
		priority: task.priority,
		dueDate: toDateInputValue(task.dueDate),
		projectId: task.projectId ?? NO_PROJECT,
	};
}

// Convert validated form values into an API payload
export function toTaskPayload(values) {
	return {
		title: values.title,
		description: values.description || null,
		status: values.status,
		priority: values.priority,
		dueDate: values.dueDate || null,
		projectId: values.projectId === NO_PROJECT ? null : values.projectId,
	};
}

// Filter tasks by search text, status, priority, and project
export function filterTasks(tasks, filters) {
	const search = filters.search.trim().toLowerCase();

	return tasks.filter((task) => {
		// Match the search against the title or description
		const matchesSearch =
			!search ||
			task.title.toLowerCase().includes(search) ||
			(task.description ?? "").toLowerCase().includes(search);

		// Allow every status when the All option is selected
		const matchesStatus =
			filters.status === ALL || task.status === filters.status;

		const matchesPriority =
			filters.priority === ALL || task.priority === filters.priority;

		// Support all projects, unassigned tasks, and specific projects
		const matchesProject =
			filters.projectId === ALL ||
			(filters.projectId === NO_PROJECT
				? !task.projectId
				: task.projectId === filters.projectId);

		return (
			matchesSearch && matchesStatus && matchesPriority && matchesProject
		);
	});
}

// Check whether any filter differs from the default state
export function hasActiveTaskFilters(filters) {
	return Object.keys(TASK_FILTER_DEFAULTS).some(
		(key) => filters[key] !== TASK_FILTER_DEFAULTS[key],
	);
}

// Group tasks by their associated project
export function groupTasksByProject(tasks, projects) {
	// Index projects by ID for efficient lookups
	const projectById = new Map(
		projects.map((project) => [project.id, project]),
	);

	// Store one task group per project
	const groups = new Map();

	// Process every task in the collection
	for (const task of tasks) {
		// Normalize tasks without a project
		const projectId = task.projectId ?? null;

		// Use a dedicated group key for unassigned tasks
		const groupKey = projectId ?? NO_PROJECT;

		const project = projectById.get(projectId) ?? null;

		// Create a group only once for each project
		if (!groups.has(groupKey)) {
			// Determine the display name of the group
			const name =
				project?.name ??
				(projectId ? "Project Unavailable" : "No project");

			// Initialize the project task group
			groups.set(groupKey, {
				id: groupKey,
				projectId,
				name,
				project,
				tasks: [],
			});
		}

		// Append the task to its matching group
		groups.get(groupKey).tasks.push(task);
	}
	// Keep unassigned tasks at the end
	const unassignedGroup = groups.get(NO_PROJECT);
	groups.delete(NO_PROJECT);

	// Keep unassigned tasks at the end
	return [...groups.values(), ...(unassignedGroup ? [unassignedGroup] : [])];
}

// Calculate completion statistics for a task group
export function getProjectTaskStats(tasks) {
	// Count all tasks assigned to the project
	const totalTasks = tasks.length;

	// Count tasks with the completed status
	const completedTasks = tasks.filter(
		(task) => task.status === "DONE",
	).length;

	// Count tasks that are not yet completed
	const remainingTasks = totalTasks - completedTasks;

	// Calculate completion percentage without dividing by zero
	const percentage =
		totalTasks === 0 ? 0 : Math.floor((completedTasks / totalTasks) * 100);

	// Return the calculated project statistics
	return { totalTasks, completedTasks, remainingTasks, percentage };
}
