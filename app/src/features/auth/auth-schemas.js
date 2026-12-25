import { z } from "zod";

const name = z
	.string()
	.trim()
	.min(2, "Name must be at least 2 characters")
	.max(50, "Name must be at most 50 characters");

const email = z
	.string()
	.trim()
	.min(1, "Email is required")
	.pipe(z.email("Enter a valid email address"));

// Validate new passwords with user-friendly messages.
const newPassword = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(128, "Please use 128 characters or fewer.");

export const registerSchema = z.object({
	name,
	email,
	password: newPassword,
});

export const loginSchema = z.object({
	email,
	password: z.string().min(1, "Password is required"),
});

// Validate password reset requests
export const forgotPasswordSchema = z.object({
  email,
});
