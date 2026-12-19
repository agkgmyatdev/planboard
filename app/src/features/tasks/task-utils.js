import { NO_PROJECT } from "./task-constants";
import { TASK_FORM_DEFAULT } from "./task-schema";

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

// A completed task is never marked as overdue
export function isTaskOverdue(task) {
	if (task.status === "DONE") return false;

	const dateValue = toDateInputValue(task.dueDate);
	if (!dateValue) return false;

	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const dueDate = new Date(`${dateValue}T00:00:00`);

	return dueDate < today;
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
        projectId: values.projectId === NO_PROJECT ? null : values.projectId
	};
}
