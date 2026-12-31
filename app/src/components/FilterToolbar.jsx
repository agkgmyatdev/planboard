import { useRef } from "react";

import {
	FadersHorizontalIcon,
	MagnifyingGlassIcon,
	CaretDownIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

// Display a compact, reusable workspace filter toolbar.
export default function FilterToolbar({
	search,
	searchLabel,
	onSearchChange,
	activeCount,
	onReset,
	children,
}) {
	// Preserve keyboard focus after clearing filters.
	const searchRef = useRef(null);

	// Determine whether any search or filter is active.
	const hasFilters = search !== "" || activeCount > 0;

	// Reset all filters and restore focus to the search field.
	function handleReset() {
		onReset();

		searchRef.current?.focus();
	}

	return (
		<Collapsible className="@container min-w-0 space-y-3">
			{/* Display the responsive search and filter toolbar. */}
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				{/* Search field. */}
				<div className="relative min-w-0 flex-[1_1_9rem]">
					<MagnifyingGlassIcon
						aria-hidden="true"
						className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
					/>

					<Input
						ref={searchRef}
						type="search"
						aria-label={searchLabel}
						placeholder={searchLabel}
						value={search}
						onChange={(event) => onSearchChange(event.target.value)}
						className="h-11 rounded-lg border-border bg-background pl-9 shadow-none"
					/>
				</div>

				{/* Toggle advanced filter controls. */}
				<CollapsibleTrigger asChild>
					<Button
						type="button"
						variant="outline"
						className="group/filter h-11 gap-2 rounded-lg px-3 shadow-none">
						<FadersHorizontalIcon aria-hidden="true" />
						Filters
						{/* Display the number of active advanced filters. */}
						{activeCount > 0 && (
							<span className="flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs tabular-nums text-primary-foreground">
								{activeCount}
							</span>
						)}
						{/* Indicate the expanded or collapsed state. */}
						<CaretDownIcon
							aria-hidden="true"
							className="size-3.5 text-muted-foreground group-data-[state=open]/filter:rotate-180"
						/>
					</Button>
				</CollapsibleTrigger>

				{/* Keep reset accessible even when filters are collapsed. */}
				{hasFilters && (
					<Button
						type="button"
						variant="ghost"
						onClick={handleReset}
						className="ml-auto min-h-11 rounded-lg px-3 text-muted-foreground hover:text-foreground">
						Clear all
					</Button>
				)}
			</div>

			{/* Display advanced controls only when expanded. */}
			<CollapsibleContent className="space-y-3 border-t border-border pt-3">
				{children}
			</CollapsibleContent>
		</Collapsible>
	);
}
