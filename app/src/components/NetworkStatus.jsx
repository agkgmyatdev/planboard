import { useEffect } from "react";

import { onlineManager } from "@tanstack/react-query";

import { toast } from "sonner";

// Use a stable ID to prevent duplicate notifications.
const OFFLINE_TOAST_ID = "planboard-offline";

// Notify users about browser connectivity changes.
export default function NetworkStatus() {
	useEffect(() => {
		// Synchronize the initial browser network state.
		function syncConnection() {
			const online = navigator.onLine;

			onlineManager.setOnline(online);

			if (!online) {
				toast.warning("You're offline", {
					id: OFFLINE_TOAST_ID,

					description: "Check your internet connection.",

					duration: Infinity,

					dismissible: false,

					closeButton: false,
				});

				return;
			}

			// Remove the warning when the browser reports reconnection.
			toast.dismiss(OFFLINE_TOAST_ID);
		}

		// Check connectivity on application startup.
		syncConnection();

		window.addEventListener("online", syncConnection);

		window.addEventListener("offline", syncConnection);

		// Clean up listeners when the component unmounts.
		return () => {
			window.removeEventListener("online", syncConnection);

			window.removeEventListener("offline", syncConnection);
		};
	}, []);

	// This component only manages notifications.
	return null;
}
