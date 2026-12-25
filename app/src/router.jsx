import { createBrowserRouter } from "react-router";

import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

import AppLayout from "./components/layouts/AppLayout";

import PageLoader from "./components/PageLoader";

// Load route modules only when requested.
function lazyPage(importPage) {
	return async () => {
		const module = await importPage();

		return {
			Component: module.default,
		};
	};
}

// Define the application routes.
export const router = createBrowserRouter([
	// Protected application routes.
	{
		element: <ProtectedRoute />,

		hydrateFallbackElement: <PageLoader />,

		children: [
			// Shared authenticated application layout.
			{
				element: <AppLayout />,

				children: [
					// Dashboard.
					{
						path: "/",

						lazy: lazyPage(
							() => import("./features/dashboard/DashboardView"),
						),
					},

					// Projects.
					{
						path: "/projects",

						lazy: lazyPage(
							() => import("./features/projects/ProjectsView"),
						),
					},

					// Tasks.
					{
						path: "/tasks",

						lazy: lazyPage(
							() => import("./features/tasks/TasksView"),
						),
					},

					// Account settings.
					{
						path: "/settings",

						lazy: lazyPage(
							() => import("./features/settings/SettingsView"),
						),
					},
				],
			},
		],
	},

	// Public authentication routes.
	{
		element: <GuestRoute />,

		hydrateFallbackElement: <PageLoader />,

		children: [
			// Login.
			{
				path: "/login",

				lazy: lazyPage(() => import("./pages/LoginPage")),
			},

			// Registration.
			{
				path: "/register",

				lazy: lazyPage(() => import("./pages/RegisterPage")),
			},

			// Password recovery.
			{
				path: "/forgot-password",

				lazy: lazyPage(() => import("./pages/ForgotPasswordPage")),
			},
		],
	},

	// Handle unknown routes.
	{
		path: "*",

		hydrateFallbackElement: <PageLoader />,

		lazy: lazyPage(() => import("./pages/NotFoundPage")),
	},
]);
