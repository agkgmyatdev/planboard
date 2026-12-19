import { z } from "zod";
import { NO_PROJECT, TASK_PRIORITIES, TASK_STATUSES } from "./task-constants";

// Validate task form values before making API requests
export const taskFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, "Task title is required")
		.max(120, "Task title must be at most 120 characters"),
	description: z
		.string()
		.trim()
		.max(1000, "Description must be at most 1000 characters"),
	status: z.enum(TASK_STATUSES, "Choose a status"),
	priority: z.enum(TASK_PRIORITIES, "Choose a priority"),
	dueDate: z.union([z.literal(""), z.iso.date()]),
    projectId: z.union([z.literal(NO_PROJECT), z.uuid()])
});

export const TASK_FORM_DEFAULT = {
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: "",
    projectId: NO_PROJECT,
}
