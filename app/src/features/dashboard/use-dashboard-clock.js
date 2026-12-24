import { useEffect, useState } from "react";

// Refresh the dashboard clock every minute
const CLOCK_REFRESH_INTERVAL = 60_000;

// Keep dashboard time synchronized with the local clock
export function useDashboardClock() {
	// Initialize the clock with the current local time
	const [now, setNow] = useState(() => new Date());

	useEffect(() => {
		// Update the current date and time
		function refreshClock() {
			setNow(new Date());
		}

		// Refresh when the browser tab becomes visible
		function handleVisibilityChange() {
			if (document.visibilityState === "visible") {
				refreshClock();
			}
		}

		// Start the automatic clock refresh
		const intervalId = window.setInterval(
			refreshClock,
			CLOCK_REFRESH_INTERVAL,
		);

		// Refresh when the browser window receives focus
		window.addEventListener("focus", refreshClock);

		// Listen for browser tab visibility changes
		document.addEventListener("visibilitychange", handleVisibilityChange);

		// Clean up the interval and event listeners
		return () => {
			window.clearInterval(intervalId);

			window.removeEventListener("focus", refreshClock);

			document.removeEventListener(
				"visibilitychange",
				handleVisibilityChange,
			);
		};
	}, []);

	// Return the synchronized dashboard date
	return now;
}
