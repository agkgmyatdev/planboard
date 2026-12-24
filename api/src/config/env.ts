import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),

	PORT: z.coerce.number().int().positive().default(4000),

	CLIENT_URL: z.url(),

	DATABASE_URL: z.string(),

	// Firebase project used for authentication
	FIREBASE_PROJECT_ID: z.string().min(1),

	// Explicitly enable destructive account deletion and its worker
	ACCOUNT_DELETION_ENABLED: z
		.enum(["true", "false"])
		.default("false")
		.transform((value) => value === "true"),
});

const result = envSchema.parse(process.env);

if (!result) {
	console.log("Invalid environment variables");
}

// Validate and export application environment variables
export const env = envSchema.parse(process.env);
