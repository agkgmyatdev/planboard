import {
	FadersHorizontalIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

// Keep frequently used controls visible and advanced options collapsible
export default function FilterToolbar({
	search,
	searchLabel,
	onSearchChange,
	activeCount,
	onReset,
	children,
}) {
	return (
		<Collapsible className="min-w-0 space-y-3">
			{/* Search and filter toolbar */}
			<div className="flex min-w-0 items-center gap-2">
				<div className="relative min-w-0 flex-1">
					<MagnifyingGlassIcon
						aria-hidden="true"
						className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
					/>

					<Input
						type="search"
						aria-label={searchLabel}
						placeholder={searchLabel}
						value={search}
						onChange={(event) => onSearchChange(event.target.value)}
						className="h-11 rounded-lg bg-card pl-9"
					/>
				</div>

				{/* Toggle advanced filters */}
				<CollapsibleTrigger asChild>
					<Button
						type="button"
						variant="outline"
						className="h-11 gap-2">
						<FadersHorizontalIcon aria-hidden="true" />
						Filters
						{/* Display the number of active filters */}
						{activeCount > 0 && (
							<span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
								{activeCount}
							</span>
						)}
					</Button>
				</CollapsibleTrigger>
			</div>

			{/* Keep reset accessible when filters are collapsed */}
			{(search !== "" || activeCount > 0) && (
				<div className="flex justify-end">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={onReset}>
						Clear all
					</Button>
				</div>
			)}

			{/* Display advanced fields only when expanded */}
			<CollapsibleContent className="space-y-4 border-t pt-4">
				{children}
			</CollapsibleContent>
		</Collapsible>
	);
}
