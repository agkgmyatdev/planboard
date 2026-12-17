import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import GuestRoute from "./components/GuestRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

export const router = createBrowserRouter([
    {
        element: <ProtectedRoute />,
        children: [{ path: "/", element: <DashboardPage />}]
    },
    {
        element: <GuestRoute />,
        children: [
            {path: "/login", element: <LoginPage />}, 
            {path: "/register", element: <RegisterPage />}
        ]
    },
    { path: "*", element: <NotFoundPage />}
])