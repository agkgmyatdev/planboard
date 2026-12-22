import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	PORT: z.coerce.number().int().positive().default(4000),
	CLIENT_URL: z.url(),
	DATABASE_URL: z.string(),
	JWT_SECRET: z
		.string()
		.min(32, "JWT_SECRET must be at least 32 characters long"),
	JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(900),
	REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce
		.number()
		.int()
		.positive()
		.default(7),
	// Firebase project used for authentication
	FIREBASE_PROJECT_ID: z.string().min(1),
});

const result = envSchema.parse(process.env);
if (!result) {
	console.log("Invalid environment variables");
}

export const env = result;
