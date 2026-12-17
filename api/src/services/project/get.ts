import { prisma } from "../../lib/db/prisma.js";
import { projectNotFoundError, projectSelect } from "./shared.js";

export async function getProject(userId: string, id: string) {
    const project = await prisma.project.findFirst({
        where: { id, userId },
        select: projectSelect,
    });

    if (!project) {
        throw projectNotFoundError();
    }

    return project;
}
