import type {
	CreateProjectInput,
	UpdateProjectInput,
} from "../config/project.js";

import { prisma } from "../lib/db/prisma.js";

import { isRecordNotFoundError } from "../lib/db/errors.js";

import { createHttpError } from "../lib/errors/httpError.js";

// Return only public project fields.
const projectSelect = {
	id: true,
	name: true,
	description: true,
	color: true,
	createdAt: true,
	updatedAt: true,
} as const;

// Create a consistent project not-found error.
function projectNotFoundError() {
	return createHttpError(404, "Project not found");
}

// List projects owned by the authenticated user.
export async function listProjects(userId: string) {
	return await prisma.project.findMany({
		where: {
			userId,
		},

		select: projectSelect,

		orderBy: {
			createdAt: "desc",
		},
	});
}

// Create a project for the authenticated user.
export async function createProject(userId: string, input: CreateProjectInput) {
	return await prisma.project.create({
		data: {
			...input,
			userId,
		},

		select: projectSelect,
	});
}

// Retrieve a project belonging to the authenticated user.
export async function getProject(userId: string, id: string) {
	const project = await prisma.project.findUnique({
		where: {
			id,
			userId,
		},

		select: projectSelect,
	});

	// Do not reveal whether another user's project exists.
	if (!project) {
		throw projectNotFoundError();
	}

	return project;
}

// Update only a project owned by the authenticated user.
export async function updateProject(
	userId: string,
	id: string,
	input: UpdateProjectInput,
) {
	try {
		return await prisma.project.update({
			where: {
				id,
				userId,
			},

			data: input,

			select: projectSelect,
		});
	} catch (error) {
		// Return the same error for missing or inaccessible projects.
		if (isRecordNotFoundError(error)) {
			throw projectNotFoundError();
		}

		throw error;
	}
}

// Delete only a project owned by the authenticated user.
export async function deleteProject(userId: string, id: string): Promise<void> {
	try {
		await prisma.project.delete({
			where: {
				id,
				userId,
			},
		});
	} catch (error) {
		// Handle missing or inaccessible projects consistently.
		if (isRecordNotFoundError(error)) {
			throw projectNotFoundError();
		}

		throw error;
	}
}
