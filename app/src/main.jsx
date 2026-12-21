import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/query-client";
import { RouterProvider } from "react-router";
import { router } from "./router";
import { Toaster } from "@/components/ui/sonner";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
			<Toaster
				position="bottom-right"
				richColors
				closeButton
				duration={3500}
			/>
		</QueryClientProvider>
	</StrictMode>,
);
