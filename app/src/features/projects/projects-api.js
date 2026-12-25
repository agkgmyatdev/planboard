import { apiRequest } from "@/lib/api/client";

import { scopedRequestOptions } from "@/lib/api/scoped-request";

const PROJECTS_ENDPOINT = "/api/projects";

// Fetch projects for the expected Firebase identity.
export async function fetchProjects(uid, signal) {
	const data = await apiRequest(
		PROJECTS_ENDPOINT,
		scopedRequestOptions(uid, signal),
	);

	return data.projects;
}

// Create a project for the identity captured at submission.
export async function createProject(values, uid) {
	const data = await apiRequest(PROJECTS_ENDPOINT, {
		...scopedRequestOptions(uid),

		method: "POST",

		body: values,
	});

	return data.project;
}

// Update a project for the expected identity.
export async function updateProject({ id, values }, uid) {
	const data = await apiRequest(
		`${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}`,
		{
			...scopedRequestOptions(uid),

			method: "PATCH",

			body: values,
		},
	);

	return data.project;
}

// Delete a project for the expected identity.
export async function deleteProject(id, uid) {
	await apiRequest(`${PROJECTS_ENDPOINT}/${encodeURIComponent(id)}`, {
		...scopedRequestOptions(uid),

		method: "DELETE",
	});
}
