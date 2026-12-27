import { randomUUID } from "node:crypto";

// Handle project requests using only the current test's data.
export async function handleProjectRequest(route, workspace, respond) {
	const request = route.request();

	const method = request.method();

	const pathname = new URL(request.url()).pathname;

	const base = "/api/projects";

	// Record requests for test assertions.
	workspace.projectRequests.push({
		method,
		pathname,
	});

	// Handle collection endpoints.
	if (pathname === base) {
		// Return all projects.
		if (method === "GET") {
			return respond(route, 200, {
				projects: workspace.projects,
			});
		}

		// Create a new project.
		if (method === "POST") {
			const { name, description, color } = request.postDataJSON();

			const now = new Date().toISOString();

			const project = {
				id: randomUUID(),
				name,
				description,
				color,
				createdAt: now,
				updatedAt: now,
			};

			workspace.projects.unshift(project);

			return respond(route, 201, {
				project,
			});
		}
	}

	// Extract the project ID.
	const id = /^\/api\/projects\/([^/]+)$/.exec(pathname)?.[1];

	// Handle individual project endpoints.
	if (id && ["GET", "PATCH", "DELETE"].includes(method)) {
		const index = workspace.projects.findIndex(
			(project) => project.id === id,
		);

		// Reject unknown projects.
		if (index === -1) {
			return respond(route, 404, {
				message: "Project not found",
			});
		}

		// Retrieve a single project.
		if (method === "GET") {
			return respond(route, 200, {
				project: workspace.projects[index],
			});
		}

		// Update supported project fields.
		if (method === "PATCH") {
			const values = request.postDataJSON();

			const project = {
				...workspace.projects[index],

				...Object.fromEntries(
					["name", "description", "color"]
						.filter((key) => Object.hasOwn(values, key))
						.map((key) => [key, values[key]]),
				),

				updatedAt: new Date().toISOString(),
			};

			workspace.projects[index] = project;

			return respond(route, 200, {
				project,
			});
		}

		// Simulate database cascade deletion for related tasks.
		workspace.projects.splice(index, 1);

		workspace.tasks = workspace.tasks.filter(
			(task) => task.projectId !== id,
		);

		return respond(route, 204);
	}

	// Block unexpected requests.
	return route.abort("blockedbyclient");
}
