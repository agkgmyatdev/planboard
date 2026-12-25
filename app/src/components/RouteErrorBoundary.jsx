import { isRouteErrorResponse, Link, useRouteError } from "react-router";

import { Button } from "@/components/ui/button";

import NotFoundPage from "@/pages/NotFoundPage";

import ErrorScreen from "./ErrorScreen";

// Recover from route rendering and loading errors.
export default function RouteErrorBoundary({ fullScreen = true }) {
	// Access the error captured by React Router.
	const error = useRouteError();

	// Reuse the not-found screen for router-generated 404 errors.
	if (isRouteErrorResponse(error) && error.status === 404) {
		return <NotFoundPage fullScreen={fullScreen} />;
	}

	// Never render raw error messages, response data or stack traces.
	return (
		<ErrorScreen
			fullScreen={fullScreen}
			title="Unable to load this page"
			description="An unexpected error occurred. Reload the page or return to your dashboard.">
			<Button
				type="button"
				onClick={() => window.location.reload()}>
				Reload page
			</Button>

			<Button
				asChild
				variant="outline">
				<Link
					to="/"
					replace>
					Back to dashboard
				</Link>
			</Button>
		</ErrorScreen>
	);
}
