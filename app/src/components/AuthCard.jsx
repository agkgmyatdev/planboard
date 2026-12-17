import { SquaresFourIcon } from "@phosphor-icons/react";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./ui/card";

function Brand() {
	return (
		<div className="flex items-center gap-2 text-lg font-semibold">
			<SquaresFourIcon
				aria-hidden="true"
				weight="bold"
				className="size-6"
			/>
			PlanBoard
		</div>
	);
}

export default function AuthCard({ title, description, children, footer }) {
	return (
		<div className="min-h-svh lg:grid lg:grid-cols-2">
			<aside className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
				<Brand />
				<p className="max-w-md text-3xl font-semibold leading-snug">
					Plan your work, track every task, and finish what matters.
				</p>
				<p className="text-sm opacity-80">PlanBoard</p>
			</aside>

			<main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-8 sm:px-6 lg:min-h-0">
				<div className="lg:hidden">
					<Brand />
				</div>

				<Card className="w-full max-w-sm sm:max-w-md">
					<CardHeader>
						<CardTitle className="text-xl sm:text-2xl mx-auto">
							{title}
						</CardTitle>
						<CardDescription className="mx-auto">{description}</CardDescription>
					</CardHeader>
					<CardContent>{children}</CardContent>
					<CardFooter className="justify-center text-center text-sm text-muted-foreground">{footer}</CardFooter>
				</Card>
			</main>
		</div>
	);
}
