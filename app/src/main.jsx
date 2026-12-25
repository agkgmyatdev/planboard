import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ThemeProvider } from "next-themes";

import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";

import { queryClient } from "./lib/query-client";
import { router } from "./router";

import AuthProvider from "./features/auth/AuthProvider";

import { Toaster } from "@/components/ui/sonner";

import "./index.css";

// Initialize the React application.
createRoot(document.getElementById("root")).render(
	<StrictMode>
		{/* Manage application-wide theme preferences. */}
		<ThemeProvider
			attribute="class"
			defaultTheme="light"
			enableSystem
			storageKey="planboard-theme"
			disableTransitionOnChange>
			{/* Provide shared server-state management. */}
			<QueryClientProvider client={queryClient}>
				{/* Provide the global authentication session. */}
				<AuthProvider>
					{/* Render application routes. */}
					<RouterProvider router={router} />
				</AuthProvider>

				{/* Global toast notification system. */}
				<Toaster
					position="bottom-right"
					richColors
					closeButton
					duration={3500}
				/>
			</QueryClientProvider>
		</ThemeProvider>
	</StrictMode>,
);
