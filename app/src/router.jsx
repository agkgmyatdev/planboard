import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import GuestRoute from "./components/GuestRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProjectsPage from "./pages/ProjectsPage";
import TasksPage from "./pages/TasksPage";
import AppLayout from "./components/layouts/AppLayout";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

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
