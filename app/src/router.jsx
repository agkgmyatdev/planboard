import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import AppLayout from "./components/layouts/AppLayout";

import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProjectsPage from "./pages/ProjectsPage";
import TasksPage from "./pages/TasksPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import SettingsPage from "./features/settings/SettingsPage";

export const router = createBrowserRouter([
	{
		element: <ProtectedRoute />,
		children: [
			{
				element: <AppLayout />,
				children: [
					{ path: "/", element: <DashboardPage /> },
					{ path: "/projects", element: <ProjectsPage /> },
					{ path: "/tasks", element: <TasksPage /> },
					{
						path: "/settings",
						element: <SettingsPage />,
					},
				],
			},
		],
	},
	{
		element: <GuestRoute />,
		children: [
			{ path: "/login", element: <LoginPage /> },
			{ path: "/register", element: <RegisterPage /> },
			{
				path: "/forgot-password",
				element: <ForgotPasswordPage />,
			},
		],
	},
	{ path: "*", element: <NotFoundPage /> },
]);
