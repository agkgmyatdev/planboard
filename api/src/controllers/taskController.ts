import type { Response, Request } from "express";
import type { ListTasksQuery } from "../config/task.js";
import { listTasks } from "../services/task/list.js";
import { getAuthUserId } from "../middlewares/requireAuth.js";
import { createTask } from "../services/task/create.js";
import { getTask } from "../services/task/get.js";
import { updateTask } from "../services/task/update.js";
import { deleteTask } from "../services/task/remove.js";

export async function list(req: Request, res: Response): Promise<void> {
    // Cleaned by validateQuery
    const query = res.locals.query as ListTasksQuery;
    const tasks = await listTasks(getAuthUserId(res), query);

    res.status(200).json({ tasks });
}

export async function create(req: Request, res: Response): Promise<void> {
    const task = await createTask(getAuthUserId(res), req.body);

    res.status(201).json({ task });
}

export async function getOne(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    const task = await getTask(getAuthUserId(res), req.params.id);

    res.status(200).json({ task });
}

export async function update(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    const task = await updateTask(getAuthUserId(res), req.params.id, req.body);

    res.status(200).json({ task });
}

export async function remove(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    await deleteTask(getAuthUserId(res), req.params.id);

    res.status(204).send();
}
