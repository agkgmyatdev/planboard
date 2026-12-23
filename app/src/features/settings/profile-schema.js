import { z } from "zod";

// Validate the editable profile fields
export const profileFormSchema = z.strictObject({
	name: z
		.string()
		.trim()
		.min(1, "Name is required")
		.max(50, "Name must be at most 50 characters"),
});
