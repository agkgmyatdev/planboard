import { prisma } from "../../lib/db/prisma.js";
import { taskNotFoundError, taskSelect } from "./shared.js";

export async function getTask(userId: string, id: string) {
	const task = await prisma.task.findFirst({
		where: { id, userId },
		select: taskSelect,
	});
	if (!task) {
		throw taskNotFoundError();
	}

	return task;
}
