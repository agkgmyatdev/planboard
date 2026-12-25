import { apiRequest } from "@/lib/api/client";

import {
	scopedRequestOptions,
	scopedMutationOptions,
} from "@/lib/api/scoped-request";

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

// Create a task within the original session.
export async function createTask(values, scope) {
	const data = await apiRequest(TASKS_ENDPOINT, {
		...scopedMutationOptions(scope),

		method: "POST",

		body: values,
	});

	return data.task;
}

// Update a task within the original session.
export async function updateTask({ id, values }, scope) {
	const data = await apiRequest(
		`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
		{
			...scopedMutationOptions(scope),

			method: "PATCH",

			body: values,
		},
	);

	return data.task;
}

// Delete a task within the original session.
export async function deleteTask(id, scope) {
	await apiRequest(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`, {
		...scopedMutationOptions(scope),

		method: "DELETE",
	});
}
