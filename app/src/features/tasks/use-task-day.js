import { useEffect, useState } from "react";
import { syncTaskDay } from "./task-utils";

const DAY_CHECK_INTERVAL = 60_000;

// Synchronize task deadlines without rendering every minute.
export function useTaskDay() {
	const [snapshot, setSnapshot] = useState(() =>
		syncTaskDay(null, new Date()),
	);

	useEffect(() => {
		// Reuse the snapshot when the calendar day has not changed.
		function refreshDay() {
			const now = new Date();

			setSnapshot((previous) => syncTaskDay(previous, now));
		}

		// Refresh deadlines when returning to the browser tab.
		function handleVisibilityChange() {
			if (document.visibilityState === "visible") {
				refreshDay();
			}
		}

		const intervalId = window.setInterval(refreshDay, DAY_CHECK_INTERVAL);

		window.addEventListener("focus", refreshDay);

		document.addEventListener("visibilitychange", handleVisibilityChange);

		// Remove timers and listeners when leaving the page.
		return () => {
			window.clearInterval(intervalId);

			window.removeEventListener("focus", refreshDay);

			document.removeEventListener(
				"visibilitychange",
				handleVisibilityChange,
			);
		};
	}, []);

	return snapshot.now;
}
