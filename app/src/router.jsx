import { createBrowserRouter } from "react-router";

import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import PageLoader from "./components/PageLoader";
import RouteErrorBoundary from "./components/RouteErrorBoundary";

import NotFoundPage from "./pages/NotFoundPage";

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
		errorElement: <RouteErrorBoundary />,
		hydrateFallbackElement: <PageLoader />,
		children: [
			// Load the shared workspace layout on demand.
			{
				lazy: lazyPage(() => import("./components/layouts/AppLayout")),
				children: [
					// Dashboard.
					{
						path: "/",
						errorElement: <RouteErrorBoundary fullScreen={false} />,
						lazy: lazyPage(
							() => import("./features/dashboard/DashboardView"),
						),
					},
					// Today planner.
					{
						path: "/today",
						errorElement: <RouteErrorBoundary fullScreen={false} />,
						lazy: lazyPage(
							() => import("./features/planner/TodayView"),
						),
					},
					// Projects.
					{
						path: "/projects",
						errorElement: <RouteErrorBoundary fullScreen={false} />,
						lazy: lazyPage(
							() => import("./features/projects/ProjectsView"),
						),
					},
					// Tasks.
					{
						path: "/tasks",
						errorElement: <RouteErrorBoundary fullScreen={false} />,
						lazy: lazyPage(
							() => import("./features/tasks/TasksView"),
						),
					},
					// Account settings.
					{
						path: "/settings",
						errorElement: <RouteErrorBoundary fullScreen={false} />,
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
		errorElement: <RouteErrorBoundary />,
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
		element: <NotFoundPage />,
		errorElement: <RouteErrorBoundary />,
	},
]);
