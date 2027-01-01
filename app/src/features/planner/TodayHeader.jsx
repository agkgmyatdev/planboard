import { CalendarBlankIcon, PlusIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import { getLocalDateInputValue } from "@/lib/date-utils";

// Format the current local calendar date.
const dateFormatter = new Intl.DateTimeFormat("en", {
	dateStyle: "full",
});

// Display the daily planner heading and primary action.
export default function TodayHeader({ now, onCreate, actionRef }) {
	return (
		<header className="flex min-w-0 flex-col gap-4 @lg:flex-row @lg:items-center @lg:justify-between">
			{/* Display the planner heading and current date. */}
			<div className="min-w-0 space-y-2">
				<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
					Today
				</h1>

				{/* Display the current local calendar date. */}
				<div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
					<CalendarBlankIcon
						aria-hidden="true"
						className="size-4 shrink-0"
					/>

					<time
						dateTime={getLocalDateInputValue(now)}
						className="min-w-0 wrap-break-word">
						{dateFormatter.format(now)}
					</time>
				</div>
			</div>

			{/* Open the task creation dialog. */}
			<Button
				ref={actionRef}
				type="button"
				aria-haspopup="dialog"
				className="min-h-11 w-full rounded-lg px-3 font-medium shadow-none @lg:w-auto @lg:shrink-0"
				onClick={onCreate}>
				<PlusIcon aria-hidden="true" />
				New task
			</Button>
		</header>
	);
}
