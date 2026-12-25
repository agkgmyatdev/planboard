import type {
	CreateTaskInput,
	UpdateTaskInput,
	ListTasksQuery,
} from "../config/task.js";

import { prisma } from "../lib/db/prisma.js";

import { isRecordNotFoundError } from "../lib/db/errors.js";

import { createHttpError } from "../lib/errors/httpError.js";

// Return only public task fields.
const taskSelect = {
	id: true,
	title: true,
	description: true,
	status: true,
	priority: true,
	dueDate: true,
	projectId: true,
	createdAt: true,
	updatedAt: true,
} as const;

// Create a consistent task not-found error.
function taskNotFoundError() {
	return createHttpError(404, "Task not found");
}

// Ensure the selected project belongs to the authenticated user.
async function assertProjectBelongsToUser(
	userId: string,
	projectId: string | null | undefined,
): Promise<void> {
	// Tasks without a project do not require a lookup.
	if (!projectId) return;

	const project = await prisma.project.findFirst({
		where: {
			id: projectId,
			userId,
		},

		select: {
			id: true,
		},
	});

	// Do not allow tasks to reference another user's project.
	if (!project) {
		throw createHttpError(404, "Project not found");
	}
}

// List tasks owned by the authenticated user.
export async function listTasks(userId: string, query: ListTasksQuery) {
	return await prisma.task.findMany({
		where: {
			userId,

			status: query.status,

			priority: query.priority,

			projectId: query.projectId,
		},

		select: taskSelect,

		orderBy: {
			createdAt: "desc",
		},
	});
}

// Create a task for the authenticated user.
export async function createTask(userId: string, input: CreateTaskInput) {
	// Verify ownership of the selected project.
	await assertProjectBelongsToUser(userId, input.projectId);

	return prisma.task.create({
		data: {
			...input,
			userId,
		},

		select: taskSelect,
	});
}

// Retrieve only a task owned by the authenticated user.
export async function getTask(userId: string, id: string) {
	const task = await prisma.task.findFirst({
		where: {
			id,
			userId,
		},

		select: taskSelect,
	});

	if (!task) {
		throw taskNotFoundError();
	}

	return task;
}

// Update only a task owned by the authenticated user.
export async function updateTask(
	userId: string,
	id: string,
	input: UpdateTaskInput,
) {
	// Verify project ownership when assigning a project.
	await assertProjectBelongsToUser(userId, input.projectId);

	try {
		return await prisma.task.update({
			where: {
				id,
				userId,
			},

			data: input,

			select: taskSelect,
		});
	} catch (error) {
		// Return 404 for missing or inaccessible tasks.
		if (isRecordNotFoundError(error)) {
			throw taskNotFoundError();
		}

		throw error;
	}
}

// Delete only a task owned by the authenticated user.
export async function deleteTask(userId: string, id: string): Promise<void> {
	try {
		await prisma.task.delete({
			where: {
				id,
				userId,
			},
		});
	} catch (error) {
		// Handle missing or inaccessible tasks consistently.
		if (isRecordNotFoundError(error)) {
			throw taskNotFoundError();
		}

		throw error;
	}
}
