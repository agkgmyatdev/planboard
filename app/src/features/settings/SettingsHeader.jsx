import { Link } from "react-router";

import { ArrowLeftIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

// Display the compact account settings header.
export default function SettingsHeader() {
	return (
		<header className="flex min-w-0 flex-col gap-3">
			{/* Navigate back to the dashboard. */}
			<Button
				asChild
				variant="ghost"
				className="-ml-2 min-h-11 w-fit gap-2 rounded-lg px-2 text-muted-foreground shadow-none hover:text-foreground">
				<Link to="/">
					<ArrowLeftIcon
						aria-hidden="true"
						className="size-4 shrink-0"
					/>
					Back to dashboard
				</Link>
			</Button>

			{/* Display the settings heading and description. */}
			<div className="min-w-0 space-y-1.5">
				<h1 className="wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">
					Account Settings
				</h1>

				<p className="text-sm leading-relaxed text-muted-foreground">
					Manage your account information and preferences.
				</p>
			</div>
		</header>
	);
}
