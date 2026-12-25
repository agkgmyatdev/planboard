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

import { userRateLimiter } from "../middlewares/rate-limit.js";

import { idParamSchema } from "../config/common.js";

// Create the project router.
export const projectRouter = Router();

// Authenticate first, then apply the user's rate limit.
projectRouter.use(requireAuth, userRateLimiter);

// List projects.
projectRouter.get("/", list);

// Create a project.
projectRouter.post("/", validateBody(createProjectSchema), create);

// Retrieve a specific project.
projectRouter.get("/:id", validateParams(idParamSchema), getOne);

// Update a project.
projectRouter.patch(
	"/:id",
	validateParams(idParamSchema),
	validateBody(updateProjectSchema),
	update,
);

// Delete a project.
projectRouter.delete("/:id", validateParams(idParamSchema), remove);
