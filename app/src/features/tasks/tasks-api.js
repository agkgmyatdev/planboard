import { apiRequest } from "@/lib/api/client";

// Base endpoint for task-related requests
const TASKS_ENDPOINT = "/api/tasks";

// Retrieve all tasks owned by the authenticated user
export async function fetchTasks() {
	const data = await apiRequest(TASKS_ENDPOINT);

	return data.tasks;
}

// Retrieve a single task by its ID
export async function fetchTask(id) {
	const data = await apiRequest(
		`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
	);

	return data.task;
}

// Create a new task using a validated API payload
export async function createTask(values) {
	const data = await apiRequest(TASKS_ENDPOINT, {
		method: "POST",
		body: values,
	});

	return data.task;
}

// Update an existing task
export async function updateTask({ id, values }) {
	const data = await apiRequest(
		`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
		{ method: "PATCH", body: values },
	);

	return data.task;
}

// Delete a task by its ID
export async function deleteTask(id) {
	await apiRequest(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, {
		method: "DELETE",
	});
}
