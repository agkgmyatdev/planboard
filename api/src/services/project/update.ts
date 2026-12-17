import { isRecordNotFoundError } from "../../lib/db/errors.js";
import type { UpdateProjectInput } from "../../config/project.js";
import { projectNotFoundError, projectSelect } from "./shared.js";
import { prisma } from "../../lib/db/prisma.js";

export async function updateProject(
    userId: string,
    id: string,
    input: UpdateProjectInput,
) {
    try {
        return await prisma.project.update({
            where: { id, userId },
            data: input,
            select: projectSelect,
        });
    } catch (error) {
        if (isRecordNotFoundError(error)) {
            throw projectNotFoundError();
        }

        throw error;
    }
}
