import { z } from "zod";

const name = z
	.string()
	.trim()
	.min(1, "Name is required")
	.max(80, "Name must be at most 80 characters");

// null clears the description
const description = z
	.string()
	.trim()
	.max(500, "Description must be at most 500 characters")
	.nullable();

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color must look like #6366f1");

export const createProjectSchema = z.object({
	name,
	description: description.optional(),
	color: color.optional(),
});

// PATCH: every field is optional, but at least one must be sent
export const updateProjectSchema = createProjectSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, "Send at least one field");

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
