import { apiRequest } from "@/lib/api/client";

import {
	scopedRequestOptions,
	scopedMutationOptions,
} from "@/lib/api/scoped-request";

const PROJECTS_ENDPOINT = "/api/projects";

// Fetch projects for the expected Firebase identity.
export async function fetchProjects(uid, signal) {
	const data = await apiRequest(
		PROJECTS_ENDPOINT,
		scopedRequestOptions(uid, signal),
	);

	return data.projects;
}

// Create a project within the original session.
export async function createProject(values, scope) {
	const data = await apiRequest(PROJECTS_ENDPOINT, {
		...scopedMutationOptions(scope),

		method: "POST",

		body: values,
	});

	return data.project;
}

// Update a project within the original session.
export async function updateProject({ id, values }, scope) {
	const data = await apiRequest(
		`${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}`,
		{
			...scopedMutationOptions(scope),

			method: "PATCH",

			body: values,
		},
	);

	return data.project;
}

// Delete a project within the original session.
export async function deleteProject(id, scope) {
	await apiRequest(`${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}`, {
		...scopedMutationOptions(scope),

		method: "DELETE",
	});
}
