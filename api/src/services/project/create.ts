import type { CreateProjectInput } from "../../config/project.js";
import { prisma } from "../../lib/db/prisma.js";
import { projectSelect } from "./shared.js";

export async function createProject(userId: string, input: CreateProjectInput) {
    return await prisma.project.create({
        data: { ...input, userId },
        select: projectSelect,
    });
}
