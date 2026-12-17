import { prisma } from "../../lib/db/prisma.js";
import { projectSelect } from "./shared.js";

export async function listProjects(userId: string) {
    return await prisma.project.findMany({
        where: { userId },
        select: projectSelect,
        orderBy: { createdAt: "desc" },
    });
}
