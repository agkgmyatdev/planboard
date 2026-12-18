import { isRecordNotFoundError } from "../../lib/db/errors.js";
import { prisma } from "../../lib/db/prisma.js";
import { taskNotFoundError } from "./shared.js";

export async function deleteTask(userId: string, id: string): Promise<void> {
	try {
		await prisma.task.delete({ where: { id, userId } });
	} catch (error) {
		// Return 404 when the task does not exist
		if (isRecordNotFoundError(error)) {
			throw taskNotFoundError();
		}
		throw error;
	}
}
