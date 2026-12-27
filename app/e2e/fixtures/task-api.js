import { randomUUID } from "node:crypto";

// Define supported writable task fields.
const taskFields = [
	"title",
	"description",
	"status",
	"priority",
	"dueDate",
	"projectId",
];

// Select public writable fields and normalize dates.
function getTaskValues(body) {
	const values = Object.fromEntries(
		taskFields
			.filter((key) => Object.hasOwn(body, key))
			.map((key) => [key, body[key]]),
	);

	// Match the API's date response format.
	if (values.dueDate) {
		values.dueDate = new Date(values.dueDate).toISOString();
	}

	return values;
}

// Handle task requests using the isolated workspace.
export async function handleTaskRequest(route, workspace, respond) {
	const request = route.request();

	const method = request.method();

	const pathname = new URL(request.url()).pathname;

	const base = "/api/tasks";

	// Read the payload only for supported write methods.
	const body =
		method === "POST" || method === "PATCH" ? request.postDataJSON() : null;

	// Record the actual payload for mutation assertions.
	workspace.taskRequests.push({
		method,
		pathname,
		body,
	});

	// Return the current task collection.
	if (pathname === base && method === "GET") {
		return respond(route, 200, {
			tasks: workspace.tasks,
		});
	}

	// Extract the requested task ID.
	const id = /^\/api\/tasks\/([^/]+)$/.exec(pathname)?.[1];

	const index = workspace.tasks.findIndex((task) => task.id === id);

	// Reject requests for nonexistent tasks.
	if (id && ["GET", "PATCH", "DELETE"].includes(method) && index === -1) {
		return respond(route, 404, {
			message: "Task not found",
		});
	}

	// Reject assignments to nonexistent projects.
	if (
		body?.projectId &&
		!workspace.projects.some((project) => project.id === body.projectId)
	) {
		return respond(route, 404, {
			message: "Project not found",
		});
	}

	// Create a new task.
	if (pathname === base && method === "POST") {
		const now = new Date().toISOString();

		const task = {
			id: randomUUID(),

			description: null,
			status: "TODO",
			priority: "MEDIUM",
			dueDate: null,
			projectId: null,

			...getTaskValues(body),

			createdAt: now,
			updatedAt: now,
		};

		workspace.tasks.unshift(task);

		return respond(route, 201, {
			task,
		});
	}

	// Retrieve an individual task.
	if (id && method === "GET") {
		return respond(route, 200, {
			task: workspace.tasks[index],
		});
	}

	// Update only the supplied task fields.
	if (id && method === "PATCH") {
		const task = {
			...workspace.tasks[index],

			...getTaskValues(body),

			updatedAt: new Date().toISOString(),
		};

		workspace.tasks[index] = task;

		return respond(route, 200, {
			task,
		});
	}

	// Delete an existing task.
	if (id && method === "DELETE") {
		workspace.tasks.splice(index, 1);

		return respond(route, 204);
	}

	// Block unexpected requests.
	return route.abort("blockedbyclient");
}
