import FilterToolbar from "@/components/FilterToolbar";
import SelectField from "@/components/SelectField";

import {
	ALL,
	NO_PROJECT,
	PRIORITY_OPTIONS,
	STATUS_OPTIONS,
	DUE_DATE_FILTER_OPTIONS,
	TASK_SORT_OPTIONS,
	TASK_FILTER_DEFAULTS,
} from "./task-config";

// Define available task status filters.
const TASK_STATUS_FILTER_OPTIONS = [
	{
		value: ALL,
		label: "All statuses",
	},

	...STATUS_OPTIONS,
];

// Define available task priority filters.
const TASK_PRIORITY_FILTER_OPTIONS = [
	{
		value: ALL,
		label: "All priorities",
	},

	...PRIORITY_OPTIONS,
];

// Display compact, controlled task filters.
export default function TaskFilters({ filters, onChange, projects = [] }) {
	// Build project filter options from available projects.
	const projectOptions = [
		{
			value: ALL,
			label: "All projects",
		},

		{
			value: NO_PROJECT,
			label: "No project",
		},

		...projects.map((project) => ({
			value: project.id,
			label: project.name,
		})),
	];

	// Define all advanced task filter fields.
	const fields = [
		{
			id: "filter-status",

			key: "status",

			label: "Status",

			options: TASK_STATUS_FILTER_OPTIONS,
		},

		{
			id: "filter-priority",

			key: "priority",

			label: "Priority",

			options: TASK_PRIORITY_FILTER_OPTIONS,
		},

		{
			id: "filter-project",

			key: "projectId",

			label: "Project",

			options: projectOptions,
		},

		{
			id: "filter-due-date",

			key: "dueDate",

			label: "Due date",

			options: DUE_DATE_FILTER_OPTIONS,
		},

		{
			id: "task-sort",

			key: "sortBy",

			label: "Sort by",

			options: TASK_SORT_OPTIONS,
		},
	];

	// Update one filter while preserving other selected values.
	function updateFilter(key, value) {
		onChange({
			...filters,

			[key]: value,
		});
	}

	// Reset an individual filter to its default value.
	function removeFilter(key) {
		updateFilter(key, TASK_FILTER_DEFAULTS[key]);
	}

	// Restore all default filter and sorting values.
	function resetFilters() {
		onChange({
			...TASK_FILTER_DEFAULTS,
		});
	}

	// Derive readable labels for active advanced filters.
	const activeFilters = fields
		.filter(({ key }) => filters[key] !== TASK_FILTER_DEFAULTS[key])
		.map(({ key, label, options }) => {
			// Resolve the selected option's readable label.
			const selected = options.find(
				(option) => option.value === filters[key],
			);

			return {
				key,

				label,

				value:
					selected?.label ??
					(key === "projectId"
						? "Unavailable project"
						: filters[key]),
			};
		});

	return (
		<FilterToolbar
			search={filters.search}
			searchLabel="Search tasks"
			onSearchChange={(value) => updateFilter("search", value)}
			activeCount={activeFilters.length}
			activeFilters={activeFilters}
			onRemoveFilter={removeFilter}
			onReset={resetFilters}>
			{/* Display responsive advanced task filters. */}
			<div className="grid min-w-0 grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
				{fields.map(({ id, key, label, options }) => (
					<SelectField
						key={key}
						id={id}
						label={label}
						options={options}
						value={filters[key]}
						onValueChange={(value) => updateFilter(key, value)}
					/>
				))}
			</div>
		</FilterToolbar>
	);
}
