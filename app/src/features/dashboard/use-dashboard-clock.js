import { useEffect, useState } from "react";

import { syncDashboardClock } from "./dashboard-utils";

// Check the dashboard clock every minute.
const CLOCK_REFRESH_INTERVAL = 60_000;

// Keep dashboard time-dependent values synchronized.
export function useDashboardClock() {
	// Store the current semantic clock snapshot.
	const [snapshot, setSnapshot] = useState(() =>
		syncDashboardClock(null, new Date()),
	);

	useEffect(() => {
		// Publish an update only when visible time-dependent values change.
		function refreshClock() {
			const currentTime = new Date();

			setSnapshot((previous) =>
				syncDashboardClock(previous, currentTime),
			);
		}

		// Refresh when the browser tab becomes visible.
		function handleVisibilityChange() {
			if (document.visibilityState === "visible") {
				refreshClock();
			}
		}

		// Start the automatic clock check.
		const intervalId = window.setInterval(
			refreshClock,
			CLOCK_REFRESH_INTERVAL,
		);

		// Refresh when the browser window receives focus.
		window.addEventListener("focus", refreshClock);

		// Listen for browser tab visibility changes.
		document.addEventListener("visibilitychange", handleVisibilityChange);

		// Clean up timers and event listeners.
		return () => {
			window.clearInterval(intervalId);

			window.removeEventListener("focus", refreshClock);

			document.removeEventListener(
				"visibilitychange",
				handleVisibilityChange,
			);
		};
	}, []);

	// Return the synchronized dashboard date.
	return snapshot.now;
}
