import { Component } from "react";

import { Button } from "@/components/ui/button";

import ErrorScreen from "./ErrorScreen";

// Catch rendering errors outside the router.
export default class AppErrorBoundary extends Component {
	state = {
		hasError: false,
	};

	// Switch to a safe fallback when a descendant crashes.
	static getDerivedStateFromError() {
		return {
			hasError: true,
		};
	}

	render() {
		// Display fallback UI when an error occurs.
		if (this.state.hasError) {
			return (
				<ErrorScreen
					title="Something went wrong"
					description="PlanBoard could not load correctly. Reload the page to try again.">
					<Button
						type="button"
						onClick={() => window.location.reload()}>
						Reload page
					</Button>

					{/* Use a normal link because router context may be unavailable. */}
					<Button
						asChild
						variant="outline">
						<a href="/">Back to dashboard</a>
					</Button>
				</ErrorScreen>
			);
		}

		// Render the application when no error has occurred.
		return this.props.children;
	}
}
