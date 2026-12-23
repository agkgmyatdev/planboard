import { z } from "zod";

// Validate the current account password
const currentPassword = z.string().min(1, "Current password is required");

// Validate the new account password
const newPassword = z
	.string()
	.min(12, "Password must be at least 12 characters")
	.max(128, "Password must be at most 128 characters");

// Validate the password confirmation
const confirmPassword = z.string().min(1, "Please confirm your new password");

// Validate the complete change password form
export const changePasswordSchema = z
	.strictObject({
		currentPassword,
		newPassword,
		confirmPassword,
	})
	.superRefine((values, ctx) => {
		// Prevent users from reusing their current password
		if (values.currentPassword === values.newPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["newPassword"],
				message:
					"New password must be different from your current password",
			});
		}

		// Ensure both new password fields match
		if (values.newPassword !== values.confirmPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "Passwords do not match",
			});
		}
	});

// Validate the password setup form for Google-only accounts
export const setPasswordSchema = z
	.strictObject({
		newPassword,
		confirmPassword,
	})
	.refine((values) => values.newPassword === values.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});
