import FilterToolbar from "@/components/FilterToolbar";
import SelectField from "@/components/SelectField";

import {
	PROJECT_FILTER_DEFAULTS,
	PROJECT_STATUS_OPTIONS,
	PROJECT_SORT_OPTIONS,
} from "./project-config";

// Display controlled project search and filter options.
export default function ProjectFilters({
	filters,
	onChange,
	statsAvailable = false,
}) {
	// Update one filter while preserving existing filters.
	function updateFilter(key, value) {
		onChange({
			...filters,
			[key]: value,
		});
	}

	// Restore the default search, status, and sorting values.
	function resetFilters() {
		onChange({
			...PROJECT_FILTER_DEFAULTS,
		});
	}

	// Disable progress sorting when statistics are unavailable.
	const sortOptions = PROJECT_SORT_OPTIONS.map((option) => ({
		...option,

		disabled: option.value === "progress" && !statsAvailable,
	}));

	// Count advanced options that differ from their defaults.
	const activeCount = ["status", "sortBy"].filter(
		(key) => filters[key] !== PROJECT_FILTER_DEFAULTS[key],
	).length;

	// Associate unavailable statistics with dependent controls.
	const statisticsDescription = statsAvailable
		? undefined
		: "project-filter-statistics-description";

	return (
		<FilterToolbar
			search={filters.search}
			searchLabel="Search projects"
			onSearchChange={(value) => updateFilter("search", value)}
			activeCount={activeCount}
			onReset={resetFilters}>
			{/* Display compact advanced project filters. */}
			<div className="grid min-w-0 grid-cols-1 gap-3 @md:grid-cols-2">
				{/* Filter projects by derived completion status. */}
				<SelectField
					id="project-filter-status"
					label="Status"
					options={PROJECT_STATUS_OPTIONS}
					value={filters.status}
					disabled={!statsAvailable}
					aria-describedby={statisticsDescription}
					onValueChange={(value) => updateFilter("status", value)}
				/>

				{/* Control the order of visible projects. */}
				<SelectField
					id="project-filter-sort"
					label="Sort by"
					options={sortOptions}
					value={filters.sortBy}
					aria-describedby={statisticsDescription}
					onValueChange={(value) => updateFilter("sortBy", value)}
				/>
			</div>

			{/* Explain unavailable statistics-based options. */}
			{!statsAvailable && (
				<p
					id="project-filter-statistics-description"
					className="text-xs text-muted-foreground">
					Status filtering and progress sorting require task
					statistics.
				</p>
			)}
		</FilterToolbar>
	);
}
