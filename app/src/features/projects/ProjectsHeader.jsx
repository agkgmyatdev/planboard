import { FolderPlusIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

// Display the projects heading and primary creation action.
export default function ProjectsHeader({ onCreate, actionRef }) {
	return (
		<header className="flex min-w-0 flex-col gap-4 @lg:flex-row @lg:items-center @lg:justify-between">
			{/* Display the projects page heading. */}
			<h1 className="min-w-0 wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">
				Projects
			</h1>

			{/* Open the project creation dialog. */}
			<Button
				ref={actionRef}
				type="button"
				aria-haspopup="dialog"
				onClick={onCreate}
				className="min-h-11 w-full rounded-lg px-3 font-medium shadow-none @lg:w-auto @lg:shrink-0">
				<FolderPlusIcon aria-hidden="true" />
				New project
			</Button>
		</header>
	);
}
