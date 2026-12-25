import { z } from "zod";

// Validate the existing password without changing its value
export const deleteAccountPasswordSchema = z.strictObject({
	currentPassword: z.string().min(1, "Current password is required"),
});

// Require explicit confirmation and a supported verification method
export const deleteAccountSchema = z
	.strictObject({
		confirmation: z.literal("DELETE", {
			error: "Type DELETE to confirm.",
		}),
		method: z.enum(["password", "google.com"]),
		currentPassword: z.string(),
	})
	.superRefine((values, ctx) => {
		// Only password-based verification requires a password
		if (values.method === "password" && !values.currentPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["currentPassword"],
				message: "Current password is required.",
			});
		}
	});
