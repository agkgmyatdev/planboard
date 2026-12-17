import { isRecordNotFoundError } from "../../lib/db/errors.js";
import { prisma } from "../../lib/db/prisma.js";

import { projectNotFoundError } from "./shared.js";

export async function deleteProject(id: string, userId: string): Promise<void> {
    try {
        await prisma.project.delete({
            where: { id, userId },
        });
    } catch (error) {
        if (isRecordNotFoundError(error)) {
            throw projectNotFoundError();
        }
        throw error;
    }
}
