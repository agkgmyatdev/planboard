import FilterToolbar from "@/components/FilterToolbar";
import SelectField from "@/components/SelectField";

import {
	PROJECT_FILTER_DEFAULTS,
	PROJECT_STATUS_OPTIONS,
	PROJECT_SORT_OPTIONS,
} from "./project-constants";

// Controlled filters for the project list
export default function ProjectFilters({
	filters,
	onChange,
	statsAvailable = false,
}) {
	// Update one filter while preserving other filters
	function updateFilter(key, value) {
		onChange({
			...filters,
			[key]: value,
		});
	}

	// Restore default project filters
	function resetFilters() {
		onChange({ ...PROJECT_FILTER_DEFAULTS });
	}

	// Disable progress sorting when statistics are unavailable
	const sortOptions = PROJECT_SORT_OPTIONS.map((option) => ({
		...option,
		disabled: option.value === "progress" && !statsAvailable,
	}));

	// Count changed advanced options
	const activeCount = ["status", "sortBy"].filter(
		(key) => filters[key] !== PROJECT_FILTER_DEFAULTS[key],
	).length;

	return (
		<FilterToolbar
			search={filters.search}
			searchLabel="Search projects"
			onSearchChange={(value) => updateFilter("search", value)}
			activeCount={activeCount}
			onReset={resetFilters}>
			{/* Advanced project filters */}
			<div className="grid min-w-0 gap-4 sm:grid-cols-2">
				<SelectField
					id="project-filter-status"
					label="Status"
					options={PROJECT_STATUS_OPTIONS}
					value={filters.status}
					disabled={!statsAvailable}
					onValueChange={(value) => updateFilter("status", value)}
				/>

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
		</FilterToolbar>
	);
}
