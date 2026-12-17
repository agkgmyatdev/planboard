import { isRecordNotFoundError } from "../../lib/db/errors.js";
import { prisma } from "../../lib/db/prisma.js";
import { taskNotFoundError } from "./shared.js";

export async function deleteTask(id: string, userId: string): Promise<void> {
    try {
        await prisma.task.delete({ where: { id, userId } });
    } catch (error) {
        if (!isRecordNotFoundError(error)) {
            throw taskNotFoundError();
        }
        throw error;
    }
}
