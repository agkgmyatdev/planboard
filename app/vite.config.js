import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

import { parseFrontendEnv } from "./src/lib/env-config.js";

// Configure Vite plugins and build options.
const config = {
	plugins: [react(), tailwindcss()],

	// Configure application import aliases.
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "./src"),
		},
	},

	// Customize production chunking with Rolldown.
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						// Keep the React runtime together.
						{
							name: "vendor-react",
							test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
							priority: 40,
						},

						// Separate client-side routing.
						{
							name: "vendor-router",
							test: /node_modules[\\/]react-router[\\/]/,
							priority: 30,
						},

						// Group Firebase SDK modules.
						{
							name: "vendor-firebase",
							test: /node_modules[\\/](firebase|@firebase[\\/][^\\/]+)[\\/]/,
							priority: 20,
						},

						// Group TanStack server-state modules.
						{
							name: "vendor-query",
							test: /node_modules[\\/]@tanstack[\\/](react-query|query-core)[\\/]/,
							priority: 10,
						},
					],
				},
			},
		},
	},
};

// Validate environment variables before starting Vite or building assets.
export default defineConfig(({ mode }) => {
	// Load only public frontend environment variables.
	const input = loadEnv(mode, import.meta.dirname, "VITE_");

	// Reject invalid frontend configuration.
	parseFrontendEnv(input, mode);

	// Return the validated Vite configuration.
	return config;
});
