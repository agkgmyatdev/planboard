import { Link } from "react-router";

import { Button } from "@/components/ui/button";

import ErrorScreen from "@/components/ErrorScreen";

// Handle unknown routes and route-level 404 responses.
export default function NotFoundPage({ fullScreen = true }) {
	return (
		<ErrorScreen
			fullScreen={fullScreen}
			title="Page not found"
			description="The page you are looking for does not exist or is no longer available.">
			{/* Return to the workspace dashboard. */}
			<Button asChild>
				<Link
					to="/"
					replace>
					Back to dashboard
				</Link>
			</Button>
		</ErrorScreen>
	);
}
