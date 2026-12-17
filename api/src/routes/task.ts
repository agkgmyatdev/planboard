import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import {
    validateBody,
    validateParams,
    validateQuery,
} from "../middlewares/validate.js";
import {
    createTaskSchema,
    listTasksQuerySchema,
    updateTaskSchema,
} from "../config/task.js";
import {
    create,
    getOne,
    list,
    remove,
    update,
} from "../controllers/taskController.js";
import { idParamSchema } from "../config/common.js";

export const taskRouter = Router();

// Every task route needs a logged-in user
taskRouter.use(requireAuth);

taskRouter.get("/", validateQuery(listTasksQuerySchema), list);
taskRouter.post("/", validateBody(createTaskSchema), create);
taskRouter.get("/:id", validateParams(idParamSchema), getOne);
taskRouter.post(
    "/:id",
    validateParams(idParamSchema),
    validateBody(updateTaskSchema),
    update,
);
taskRouter.post("/:id", validateParams(idParamSchema), remove);
