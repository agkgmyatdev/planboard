import { Router } from "express";

import { requireAuth } from "../middlewares/requireAuth.js";

import { userRateLimiter } from "../middlewares/rate-limit.js";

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
	list,
	getOne,
	remove,
	update,
} from "../controllers/taskController.js";

import { idParamSchema } from "../config/common.js";

// Create the task router.
export const taskRouter = Router();

// Require authentication and apply the user's rate limit.
taskRouter.use(requireAuth, userRateLimiter);

// List and filter tasks.
taskRouter.get("/", validateQuery(listTasksQuerySchema), list);

// Create a new task.
taskRouter.post("/", validateBody(createTaskSchema), create);

// Retrieve a specific task.
taskRouter.get("/:id", validateParams(idParamSchema), getOne);

// Update a task.
taskRouter.patch(
	"/:id",
	validateParams(idParamSchema),
	validateBody(updateTaskSchema),
	update,
);

// Delete a task.
taskRouter.delete("/:id", validateParams(idParamSchema), remove);
