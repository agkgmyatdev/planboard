import { apiRequest } from "@/lib/api/client";

import { scopedRequestOptions } from "@/lib/api/scoped-request";

const TASKS_ENDPOINT = "/api/tasks";

// Fetch tasks for the expected Firebase identity.
export async function fetchTasks(uid, signal) {
	const data = await apiRequest(
		TASKS_ENDPOINT,
		scopedRequestOptions(uid, signal),
	);

	return data.tasks;
}

// Fetch one task for the expected Firebase identity.
export async function fetchTask(id, uid, signal) {
	const data = await apiRequest(
		`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
		scopedRequestOptions(uid, signal),
	);

	return data.task;
}

// Create a task for the identity captured at submission.
export async function createTask(values, uid) {
	const data = await apiRequest(TASKS_ENDPOINT, {
		...scopedRequestOptions(uid),

		method: "POST",

		body: values,
	});

	return data.task;
}

// Update a task for the expected identity.
export async function updateTask({ id, values }, uid) {
	const data = await apiRequest(
		`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
		{
			...scopedRequestOptions(uid),

			method: "PATCH",

			body: values,
		},
	);

	return data.task;
}

// Delete a task for the expected identity.
export async function deleteTask(id, uid) {
	await apiRequest(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, {
		...scopedRequestOptions(uid),

		method: "DELETE",
	});
}
