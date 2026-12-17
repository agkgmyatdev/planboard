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

const newPassword = z
	.string()
	.min(8, "Password must be at least 8 characters")
	.max(72, "Password must be at most 72 characters");

export const registerSchema = z.object({
    name,
    email,
    password: newPassword,
})

export const loginSchema = z.object({
    email,
    password: z.string().min(1, "Password is required")
})