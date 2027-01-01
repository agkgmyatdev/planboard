import { PlusIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

// Display the tasks heading and primary creation action.
export default function TasksHeader({ onCreate, actionRef }) {
	return (
		<header className="flex min-w-0 flex-col gap-4 @lg:flex-row @lg:items-center @lg:justify-between">
			{/* Display the tasks page heading. */}
			<h1 className="min-w-0 wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">
				Tasks
			</h1>

			{/* Open the task creation dialog. */}
			<Button
				ref={actionRef}
				type="button"
				aria-haspopup="dialog"
				onClick={onCreate}
				className="min-h-11 w-full rounded-lg px-3 font-medium shadow-none @lg:w-auto @lg:shrink-0">
				<PlusIcon aria-hidden="true" />
				New task
			</Button>
		</header>
	);
}
