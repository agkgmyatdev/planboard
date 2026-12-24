import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/SelectField";

import {
	ArrowCounterClockwiseIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react";

import {
	PROJECT_FILTER_DEFAULTS,
	PROJECT_STATUS_OPTIONS,
	PROJECT_SORT_OPTIONS,
} from "./project-constants";

import { hasActiveProjectFilters } from "./project-utils";

// Controlled filters for the project list
export default function ProjectFilters({
	filters,
	onChange,
	statsAvailable = false,
}) {
	// Update one filter while preserving the remaining filters
	function updateFilter(key, value) {
		onChange({
			...filters,
			[key]: value,
		});
	}

	// Restore the default project filters
	function resetFilters() {
		onChange({ ...PROJECT_FILTER_DEFAULTS });
	}

	// Disable progress sorting when task statistics are unavailable
	const sortOptions = PROJECT_SORT_OPTIONS.map((option) => ({
		...option,
		disabled: option.value === "progress" && !statsAvailable,
	}));

	return (
		<div className="flex min-w-0 flex-col gap-4">
			{/* Filter panel header */}
			<div className="flex items-center justify-between gap-3">
				<h2 className="text-sm font-medium">Filters</h2>

				{/* Restore the default filter values */}
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={resetFilters}
					disabled={!hasActiveProjectFilters(filters)}>
					<ArrowCounterClockwiseIcon aria-hidden="true" />
					Reset
				</Button>
			</div>

			{/* Responsive project filter controls */}
			<div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{/* Search projects by name or description */}
				<div className="flex min-w-0 flex-col gap-2">
					<Label htmlFor="project-search">Search</Label>

					<div className="relative">
						<MagnifyingGlassIcon
							className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>

						<Input
							id="project-search"
							type="search"
							placeholder="Search projects..."
							value={filters.search}
							onChange={(event) =>
								updateFilter("search", event.target.value)
							}
							className="h-11 rounded-lg bg-card pl-9"
						/>
					</div>
				</div>

				{/* Filter projects by their derived status */}
				<SelectField
					id="project-filter-status"
					label="Status"
					options={PROJECT_STATUS_OPTIONS}
					value={filters.status}
					disabled={!statsAvailable}
					onValueChange={(value) => updateFilter("status", value)}
				/>

				{/* Sort the visible project collection */}
				<SelectField
					id="project-filter-sort"
					label="Sort by"
					options={sortOptions}
					value={filters.sortBy}
					onValueChange={(value) => updateFilter("sortBy", value)}
				/>
			</div>

			{/* Explain unavailable statistics-based filters */}
			{!statsAvailable && (
				<p className="text-xs text-muted-foreground">
					Status filtering and progress sorting require task
					statistics.
				</p>
			)}
		</div>
	);
}
