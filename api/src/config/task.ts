import { z } from "zod";
import { TaskStatus, TaskPriority } from "../generated/prisma/enums.js";

const title = z
	.string()
	.trim()
	.min(1, "Task is required")
	.max(120, "Task must be at most 120 characters");

// null clears the value
const description = z
	.string()
	.trim()
	.max(1000, "Description must be at most 1000 characters")
	.nullable();

const status = z.enum(TaskStatus);
const priority = z.enum(TaskPriority);

// Accept valid ISO dates and timestamps only.
const dueDate = z
	.union([
		z.iso.date(),
		z.iso.datetime({
			offset: true,
		}),
	])
	.pipe(z.coerce.date())
	.nullable();

// A task may belong to one of your projects, or to none
const projectId = z.uuid().nullable();

export const createTaskSchema = z.object({
	title,
	description: description.optional(),
	status: status.optional(),
	priority: priority.optional(),
	dueDate: dueDate.optional(),
	projectId: projectId.optional(),
});

// PATCH: every field is optional, but at least one must be sent
export const updateTaskSchema = createTaskSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, "Send at least one field");

// Query strings are always text, so Zod only checks the shape here
export const listTasksQuerySchema = z.object({
	status: status.optional(),
	priority: priority.optional(),
	projectId: z.uuid().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
