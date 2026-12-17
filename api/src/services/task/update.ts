import type { UpdateTaskInput } from "../../config/task.js";
import { isRecordNotFoundError } from "../../lib/db/errors.js";
import { prisma } from "../../lib/db/prisma.js";
import {
    assertProjectBelongsToUser,
    taskNotFoundError,
    taskSelect,
} from "./shared.js";

export async function updateTask(
    id: string,
    userId: string,
    input: UpdateTaskInput,
) {
    // Only checks when a project id is being set; null or undefined is skipped
    await assertProjectBelongsToUser(userId, input.projectId);

    try {
        return await prisma.task.update({
            where: { id, userId },
            data: input,
            select: taskSelect,
        });
    } catch (error) {
        if (!isRecordNotFoundError(error)) {
            throw taskNotFoundError();
        }
        throw error;
    }
}
