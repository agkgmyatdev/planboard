import { usePageTitle } from "@/lib/use-page-title";

import BrandIcon from "./BrandIcon";

import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
} from "./ui/card";

// Shared PlanBoard branding.
function Brand() {
	return (
		<div className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
			{/* Display the PlanBoard brand icon. */}
			<BrandIcon className="size-12" />

			<span>PlanBoard</span>
		</div>
	);
}

// Shared authentication layout.
export default function AuthCard({
	pageTitle,
	title,
	description,
	children,
	footer,
}) {
	// Set a descriptive browser title for the authentication page.
	usePageTitle(pageTitle ?? title);

	return (
		// Center authentication content on all screen sizes.
		<main className="flex min-h-svh flex-col items-center justify-center gap-8 bg-background px-5 py-10 sm:px-6 sm:py-12">
			{/* Shared authentication branding. */}
			<Brand />

			{/* Borderless authentication form container. */}
			<Card className="w-full max-w-sm gap-7 rounded-none bg-transparent py-0 shadow-none ring-0">
				{/* Authentication page heading. */}
				<CardHeader className="gap-2 px-0 text-center">
					<h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
						{title}
					</h1>

					<CardDescription className="text-sm leading-relaxed text-muted-foreground">
						{description}
					</CardDescription>
				</CardHeader>

				{/* Render the page-specific authentication form. */}
				<CardContent className="px-0">{children}</CardContent>

				{/* Display optional authentication navigation. */}
				{footer && (
					<CardFooter className="justify-center px-0 text-center text-sm text-muted-foreground">
						{footer}
					</CardFooter>
				)}
			</Card>
		</main>
	);
}
