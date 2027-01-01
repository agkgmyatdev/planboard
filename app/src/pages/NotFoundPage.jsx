import { Link } from "react-router";

import { ArrowLeftIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import ErrorScreen from "@/components/ErrorScreen";

// Handle unknown routes and route-level 404 responses.
export default function NotFoundPage({ fullScreen = true }) {
	return (
		<ErrorScreen
			icon={MagnifyingGlassIcon}
			fullScreen={fullScreen}
			title="Page not found"
			description="The page you are looking for does not exist or is no longer available.">
			{/* Return to the workspace dashboard. */}
			<Button
				asChild
				className="w-full">
				<Link
					to="/"
					replace>
					<ArrowLeftIcon
						className="size-4 shrink-0"
						aria-hidden="true"
					/>
					Back to dashboard
				</Link>
			</Button>
		</ErrorScreen>
	);
}
