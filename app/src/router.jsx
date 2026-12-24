import { createBrowserRouter } from "react-router";

import ProtectedRoute from "./components/ProtectedRoute";

import GuestRoute from "./components/GuestRoute";

import AppLayout from "./components/layouts/AppLayout";

import PageLoader from "./components/PageLoader";

// Load page modules only when their routes are requested
function lazyPage(importPage) {
	return async () => {
		const module = await importPage();

		return {
			Component: module.default,
		};
	};
}

// Define the application routes
export const router = createBrowserRouter([
	{
		element: <ProtectedRoute />,
		hydrateFallbackElement: <PageLoader />,

		children: [
			{
				element: <AppLayout />,

				children: [
					{
						path: "/",
						lazy: lazyPage(() => import("./pages/DashboardPage")),
					},
					{
						path: "/projects",
						lazy: lazyPage(() => import("./pages/ProjectsPage")),
					},
					{
						path: "/tasks",
						lazy: lazyPage(() => import("./pages/TasksPage")),
					},
					{
						path: "/settings",
						lazy: lazyPage(
							() => import("./features/settings/SettingsPage"),
						),
					},
				],
			},
		],
	},

	{
		element: <GuestRoute />,
		hydrateFallbackElement: <PageLoader />,

		children: [
			{
				path: "/login",
				lazy: lazyPage(() => import("./pages/LoginPage")),
			},
			{
				path: "/register",
				lazy: lazyPage(() => import("./pages/RegisterPage")),
			},
			{
				path: "/forgot-password",
				lazy: lazyPage(() => import("./pages/ForgotPasswordPage")),
			},
		],
	},

	{
		path: "*",
		hydrateFallbackElement: <PageLoader />,
		lazy: lazyPage(() => import("./pages/NotFoundPage")),
	},
]);
