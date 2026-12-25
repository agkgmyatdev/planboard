import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ThemeProvider } from "next-themes";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";
import AuthProvider from "./features/auth/AuthProvider";

import { queryClient } from "./lib/query-client";

import { router } from "./router";
import AppErrorBoundary from "./components/AppErrorBoundary";
import NetworkStatus from "./components/NetworkStatus";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";

// Keep detailed development errors and use safe production logs.
const rootOptions = import.meta.env.PROD
	? {
			onCaughtError: () => console.error("Application rendering failed."),

			onUncaughtError: () =>
				console.error("Application rendering failed."),

			onRecoverableError: () =>
				console.error("Application recovered from an error."),
		}
	: undefined;

createRoot(document.getElementById("root"), rootOptions).render(
	<StrictMode>
		{/* Protect all application providers. */}
		<AppErrorBoundary>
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
						{/* Render routes with safe production logging. */}
						<RouterProvider
							router={router}
							onError={
								import.meta.env.PROD
									? () =>
											console.error(
												"Route loading failed.",
											)
									: undefined
							}
						/>
					</AuthProvider>

					{/* Global toast notification system. */}
					<Toaster
						position="bottom-right"
						richColors
						closeButton
						duration={3500}
					/>

					{/* Monitor browser connectivity across all pages. */}
					<NetworkStatus />
				</QueryClientProvider>
			</ThemeProvider>
		</AppErrorBoundary>
	</StrictMode>,
);
