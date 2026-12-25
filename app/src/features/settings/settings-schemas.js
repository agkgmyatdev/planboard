import { z } from "zod";

// Validate editable profile fields.
export const profileFormSchema = z.strictObject({
	name: z
		.string()
		.trim()
		.min(1, "Name is required")
		.max(50, "Name must be at most 50 characters"),
});

// Validate the existing password without modifying its value.
const currentPassword = z.string().min(1, "Current password is required");

// Validate new passwords with user-friendly messages.
const newPassword = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(128, "Please use 128 characters or fewer.");

// Require password confirmation.
const confirmPassword = z.string().min(1, "Please confirm your new password");

// Validate the complete change password form.
export const changePasswordSchema = z
	.strictObject({
		currentPassword,
		newPassword,
		confirmPassword,
	})
	.superRefine((values, ctx) => {
		// Prevent users from reusing their current password.
		if (values.currentPassword === values.newPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["newPassword"],
				message:
					"New password must be different from your current password",
			});
		}

		// Ensure both new password fields match.
		if (values.newPassword !== values.confirmPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "Passwords do not match",
			});
		}
	});

// Validate password setup for Google-only accounts.
export const setPasswordSchema = z
	.strictObject({
		newPassword,
		confirmPassword,
	})
	.refine((values) => values.newPassword === values.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});

// Validate the existing password before reauthentication.
export const deleteAccountPasswordSchema = z.strictObject({
	currentPassword,
});

// Require explicit confirmation and a supported verification method.
export const deleteAccountSchema = z
	.strictObject({
		confirmation: z.literal("DELETE", {
			error: "Type DELETE to confirm.",
		}),

		method: z.enum(["password", "google.com"]),

		currentPassword: z.string(),
	})
	.superRefine((values, ctx) => {
		// Only password-based verification requires a password.
		if (values.method === "password" && !values.currentPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["currentPassword"],
				message: "Current password is required.",
			});
		}
	});
