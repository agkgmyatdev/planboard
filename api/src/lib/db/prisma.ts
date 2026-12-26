import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
import { env } from "../../config/env.js";

// Configure the adapter-owned PostgreSQL connection pool.
const adapter = new PrismaPg(
	{
		connectionString: env.DATABASE_URL,
		max: env.DB_POOL_MAX,
		connectionTimeoutMillis: env.DB_CONNECTION_TIMEOUT_MS,
		idleTimeoutMillis: env.DB_IDLE_TIMEOUT_MS,
	},
	{
		// Report idle connection errors without exposing credentials.
		onPoolError: () => {
			console.error("Database pool connection failed.");
		},
	},
);

// Reuse one Prisma Client per API process.
const prisma = new PrismaClient({ adapter });

export { prisma };
