import "dotenv/config";
import { z } from "zod";

// Accept only an HTTP(S) origin, without credentials or a path.
const clientOrigin = z.url().transform((value, ctx) => {
	const url = new URL(value);

	if (
		!["http:", "https:"].includes(url.protocol) ||
		url.username ||
		url.password ||
		url.pathname !== "/" ||
		url.search ||
		url.hash
	) {
		ctx.addIssue({
			code: "custom",
			message: "Expected an HTTP(S) origin",
		});

		return z.NEVER;
	}

	return url.origin;
});

// Accept PostgreSQL connection URLs only.
const databaseUrl = z.url().refine((value) => {
	const url = URL.parse(value);

	return (
		url !== null &&
		["postgres:", "postgresql:"].includes(url.protocol) &&
		Boolean(url.hostname)
	);
}, "Expected a PostgreSQL connection URL");

// Accept bounded positive integers from environment variables.
function positiveIntegerEnv(
	defaultValue: number,
	minimum: number,
	maximum: number,
) {
	return z
		.string()
		.regex(/^[1-9][0-9]*$/)
		.default(String(defaultValue))
		.transform(Number)
		.pipe(z.number().int().min(minimum).max(maximum));
}

// Validate supported runtime configuration.
const envSchema = z
	.object({
		// Identify the Node.js runtime environment.
		NODE_ENV: z
			.enum(["development", "test", "production"])
			.default("development"),

		// Identify the application deployment environment.
		APP_ENV: z.enum(["development", "test", "staging", "production"]),

		// Configure the HTTP server port.
		PORT: z.coerce.number().int().min(1).max(65535).default(4000),

		CLIENT_URL: clientOrigin,

		DATABASE_URL: databaseUrl,

		// Bound database connections per API instance.
		DB_POOL_MAX: positiveIntegerEnv(5, 1, 20),

		// Bound connection acquisition and connection establishment.
		DB_CONNECTION_TIMEOUT_MS: positiveIntegerEnv(10_000, 1_000, 30_000),

		// Release unused database connections.
		DB_IDLE_TIMEOUT_MS: positiveIntegerEnv(30_000, 1_000, 120_000),

		FIREBASE_PROJECT_ID: z.string().trim().min(1),

		// Trust only the deployment-configured proxy hops.
		TRUST_PROXY_HOPS: z
			.string()
			.regex(/^(0|[1-9][0-9]*)$/)
			.default("0")
			.transform(Number)
			.pipe(z.number().int().min(0).max(10)),

		// Control permanent account deletion availability.
		ACCOUNT_DELETION_ENABLED: z
			.enum(["true", "false"])
			.default("false")
			.transform((value) => value === "true"),
	})

	.superRefine((value, ctx) => {
		// Resolve the expected Node.js runtime environment.
		const expectedRuntime =
			value.APP_ENV === "staging" ? "production" : value.APP_ENV;

		// Reject inconsistent runtime and deployment environments.
		if (value.NODE_ENV !== expectedRuntime) {
			ctx.addIssue({
				code: "custom",
				path: ["NODE_ENV"],
				message: "Runtime environment does not match APP_ENV",
			});
		}

		// Require a secure frontend origin in deployed environments.
		if (
			value.NODE_ENV === "production" &&
			!value.CLIENT_URL.startsWith("https://")
		) {
			ctx.addIssue({
				code: "custom",
				path: ["CLIENT_URL"],
				message: "Production requires HTTPS",
			});
		}
	});

// Fail fast without printing environment values or credentials.
export function parseEnv(input: NodeJS.ProcessEnv) {
	const result = envSchema.safeParse(input);

	if (!result.success) {
		const fields = [
			...new Set(
				result.error.issues.map(
					(issue) => issue.path.join(".") || "environment",
				),
			),
		];

		throw new Error(`Invalid environment variables: ${fields.join(", ")}`);
	}

	return result.data;
}

// Validate the environment once at application startup.
export const env = parseEnv(process.env);
