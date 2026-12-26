import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
	schema: "src/prisma/schema.prisma",

	migrations: {
		path: "src/prisma/migrations",
	},

	datasource: {
		// Prefer a direct connection for migrations when configured.
		url: process.env["DIRECT_DATABASE_URL"] || process.env["DATABASE_URL"],
	},
});
