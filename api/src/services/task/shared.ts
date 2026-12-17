import { prisma } from "../../lib/db/prisma.js";
import { createHttpError } from "../../lib/errors/httpError.js";

// The task fields we send back to the client
export const taskSelect = {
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

export function taskNotFoundError() {
    return createHttpError(404, "Task not found");
}

// A task can only be linked to a project that belongs to the same user
export async function assertProjectBelongsToUser(
    userId: string,
    projectId: string | null | undefined,
): Promise<void> {
    // No project (or clearing it) needs no check
    if (!projectId) return;

    const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
        select: { id: true },
    });

    if (!project) {
        throw createHttpError(404, "Project not found");
    }
}
