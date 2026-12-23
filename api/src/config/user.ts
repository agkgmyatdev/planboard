import { z } from "zod";

// Validate the user's display name
const name = z
	.string()
	.trim()
	.min(1, "Name is required")
	.max(50, "Name must be at most 50 characters");

// Allow only supported profile fields
export const updateProfileSchema = z.strictObject({
	name,
});

// Infer the validated profile update input
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
