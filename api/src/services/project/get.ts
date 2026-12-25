import { prisma } from "../../lib/db/prisma.js";

import { projectNotFoundError, projectSelect } from "./shared.js";

// Retrieve a single project belonging to the authenticated user.
export async function getProject(userId: string, id: string) {
	// Require a unique project ID and enforce ownership.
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
