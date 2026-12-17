import type { Request, Response } from "express";
import { listProjects } from "../services/project/list.js";
import { getAuthUserId } from "../middlewares/requireAuth.js";
import { createProject } from "../services/project/create.js";
import { getProject } from "../services/project/get.js";
import { updateProject } from "../services/project/update.js";
import { deleteProject } from "../services/project/remove.js";

export async function list(req: Request, res: Response): Promise<void> {
    const projects = await listProjects(getAuthUserId(res));

    res.status(200).json({ projects });
}

export async function create(req: Request, res: Response): Promise<void> {
    const project = await createProject(getAuthUserId(res), req.body);

    res.status(201).json({ project });
}

export async function getOne(req: Request, res: Response): Promise<void> {
    const project = await getProject(getAuthUserId(res), res.locals.id);

    res.status(200).json({ project });
}

export async function update(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    const project = await updateProject(
        getAuthUserId(res),
        req.params.id,
        req.body,
    );

    res.status(200).json({ project });
}

export async function remove(
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> {
    await deleteProject(getAuthUserId(res), req.params.id);

    res.status(204).send();
}
