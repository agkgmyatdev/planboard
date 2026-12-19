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
		<div className="flex items-center gap-3 text-xl font-semibold tracking-tight">
			{/* Inverted brand mark for light and dark surfaces */}
			<span className="flex size-10 items-center justify-center rounded-xl bg-current">
				<SquaresFourIcon
					aria-hidden="true"
					weight="bold"
					className="size-6 text-background lg:text-zinc-950"
				/>
			</span>
			PlanBoard
		</div>
	);
}

export default function AuthCard({ title, description, children, footer }) {
	return (
		/* Responsive authentication layout */
		<div className="min-h-svh bg-background lg:grid lg:grid-cols-2 lg:gap-4 lg:p-4">
			{/* Desktop branding panel */}
			<aside className="hidden flex-col justify-between rounded-2xl bg-zinc-950 p-10 text-zinc-50 lg:flex xl:p-14">
				<Brand />
				<div className="max-w-lg space-y-5">
					<h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
						Plan your work. Make progress.
					</h2>
					<p className="max-w-sm text-base leading-relaxed text-zinc-400">
						Organize projects, manage tasks, and focus on what
						matters.
					</p>
				</div>
				<div aria-hidden="true" />
			</aside>

			{/* Center the authentication form */}
			<main className="flex min-h-svh min-w-0 flex-col items-center justify-center gap-8 px-6 py-10 lg:min-h-0">
				<div className="mb-4 lg:hidden">
					<Brand />
				</div>

				<Card className="w-full max-w-sm gap-8 bg-transparent py-0 shadow-none ring-0">
					<CardHeader className="gap-2 px-0 text-left">
						<h1 className="text-3xl font-semibold tracking-tight text-foreground">
							{title}
						</h1>
						<CardDescription className="text-sm leading-relaxed text-muted-foreground">
							{description}
						</CardDescription>
					</CardHeader>
					<CardContent className="px-0">{children}</CardContent>
					<CardFooter className="justify-center  px-0 text-center text-sm text-muted-foreground">
						{footer}
					</CardFooter>
				</Card>
			</main>
		</div>
	);
}
