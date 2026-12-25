import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// https://vite.dev/config/
export default defineConfig({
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
});
