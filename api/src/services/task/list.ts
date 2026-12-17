import type { ListTasksQuery } from "../../config/task.js";
import { prisma } from "../../lib/db/prisma.js";
import { taskSelect } from "./shared.js";

export async function listTasks(userId: string, query: ListTasksQuery) {
    return await prisma.task.findMany({
        where: {
            userId,
            status: query.status,
            priority: query.priority,
            projectId: query.projectId,
        },
        select: taskSelect,
        orderBy: { createdAt: "desc" },
    });
}
