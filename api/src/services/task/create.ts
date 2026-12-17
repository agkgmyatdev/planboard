import type { CreateTaskInput } from "../../config/task.js";
import { prisma } from "../../lib/db/prisma.js";
import { assertProjectBelongsToUser, taskSelect } from "./shared.js";

export async function createTask(userId: string, input: CreateTaskInput) {
    await assertProjectBelongsToUser(userId, input.projectId);

    return prisma.task.create({
        data: { ...input, userId },
        select: taskSelect,
    });
}
