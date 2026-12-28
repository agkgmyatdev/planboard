import { useEffect } from "react";

// Synchronize the browser title with the active page.
export function usePageTitle(title) {
	useEffect(() => {
		// Ignore screens that do not own the document title.
		if (!title) return;

		document.title = `${title} | PlanBoard`;
	}, [title]);
}
