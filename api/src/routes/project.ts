import { Router } from "express";
import { validateBody, validateParams } from "../middlewares/validate.js";
import { createProjectSchema, updateProjectSchema } from "../config/project.js";
import {
    create,
    list,
    getOne,
    remove,
    update,
} from "../controllers/projectController.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { idParamSchema } from "../config/common.js";

export const projectRouter = Router();

// Every project route needs a logged-in user
projectRouter.use(requireAuth);

projectRouter.get("/", list);
projectRouter.post("/", validateBody(createProjectSchema), create);
projectRouter.get("/:id", validateParams(idParamSchema), getOne);
projectRouter.patch(
    "/:id",
    validateParams(idParamSchema),
    validateBody(updateProjectSchema),
    update,
);
projectRouter.delete("/:id", validateParams(idParamSchema), remove);
