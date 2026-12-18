import { apiRequest } from "@/lib/api/client";

export async function fetchProjects() {
	const data = await apiRequest("/api/projects");

	return data.projects;
}

export async function createProject(values) {
	const data = await apiRequest("/api/projects", {
		method: "POST",
		body: values,
	});

	return data.project;
}

export async function updateProject({ id, values }) {
	const data = await apiRequest(`/api/projects/${id}`, {
		method: "PATCH",
		body: values,
	});

	return data.project;
}

export async function deleteProject(id) {
	return await apiRequest(`/api/projects/${id}`, {method: "DELETE"})
}
