import { z } from "zod";

// Validate the existing password without changing its value
export const deleteAccountPasswordSchema = z.strictObject({
	currentPassword: z.string().min(1, "Current password is required"),
});
