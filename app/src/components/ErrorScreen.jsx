import { useId } from "react";

import { WarningCircleIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { usePageTitle } from "@/lib/use-page-title";

// Display a shared, theme-aware error screen.
export default function ErrorScreen({
	title,
	description,
	icon: Icon = WarningCircleIcon,
	fullScreen = true,
	children,
}) {
	// Set the title only when the error owns the full page.
	usePageTitle(fullScreen ? title : null);

	// Associate the screen with its accessible heading.
	const headingId = useId();

	// Use a main landmark only outside the workspace layout.
	const Container = fullScreen ? "main" : "section";

	return (
		<Container
			aria-labelledby={headingId}
			className={cn(
				"grid w-full min-w-0 place-items-center px-4 py-8 sm:px-6 sm:py-12",

				fullScreen ? "min-h-svh bg-background" : "min-h-[50vh]",
			)}>
			{/* Display the compact recovery card. */}
			<div className="flex w-full min-w-0 max-w-sm flex-col items-center gap-5 rounded-lg border border-border bg-card p-5 text-center text-card-foreground sm:p-6">
				{/* Display the appropriate decorative error icon. */}
				<div
					aria-hidden="true"
					className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
					<Icon
						weight="duotone"
						className="size-6"
					/>
				</div>

				{/* Announce the error without exposing internal details. */}
				<div
					role="alert"
					className="w-full min-w-0 space-y-2">
					<h1
						id={headingId}
						className="wrap-break-word text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
						{title}
					</h1>

					<p className="wrap-break-word text-sm leading-relaxed text-muted-foreground">
						{description}
					</p>
				</div>

				{/* Display responsive recovery actions. */}
				{children && (
					<div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center [&>[data-slot=button]]:min-h-11 [&>[data-slot=button]]:max-w-full [&>[data-slot=button]]:rounded-lg [&>[data-slot=button]]:px-4 [&>[data-slot=button]]:whitespace-normal [&>[data-slot=button]]:shadow-none">
						{children}
					</div>
				)}
			</div>
		</Container>
	);
}
