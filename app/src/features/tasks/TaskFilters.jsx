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
} from "./task-constants";

// Controlled filters for the task list
export default function TaskFilters({ filters, onChange, projects = [] }) {
	// Build project options dynamically
	const projectOptions = [
		{ value: ALL, label: "All projects" },
		{ value: NO_PROJECT, label: "No project" },

		...projects.map((project) => ({
			value: project.id,
			label: project.name,
		})),
	];

	// Update one filter while preserving other filters
	function updateFilter(key, value) {
		onChange({
			...filters,
			[key]: value,
		});
	}

	// Restore default task filters and sorting
	function resetFilter() {
		onChange({ ...TASK_FILTER_DEFAULTS });
	}

	// Count changed advanced options
	const activeCount = [
		"status",
		"priority",
		"projectId",
		"dueDate",
		"sortBy",
	].filter((key) => filters[key] !== TASK_FILTER_DEFAULTS[key]).length;

	return (
		<FilterToolbar
			search={filters.search}
			searchLabel="Search tasks"
			onSearchChange={(value) => updateFilter("search", value)}
			activeCount={activeCount}
			onReset={resetFilter}>
			{/* Advanced task filters */}
			<div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{/* Filter by status */}
				<SelectField
					id="filter-status"
					label="Status"
					options={[
						{
							value: ALL,
							label: "All statuses",
						},
						...STATUS_OPTIONS,
					]}
					value={filters.status}
					onValueChange={(value) => updateFilter("status", value)}
				/>

				{/* Filter by priority */}
				<SelectField
					id="filter-priority"
					label="Priority"
					options={[
						{
							value: ALL,
							label: "All priorities",
						},
						...PRIORITY_OPTIONS,
					]}
					value={filters.priority}
					onValueChange={(value) => updateFilter("priority", value)}
				/>

				{/* Filter by project */}
				<SelectField
					id="filter-project"
					label="Project"
					options={projectOptions}
					value={filters.projectId}
					onValueChange={(value) => updateFilter("projectId", value)}
				/>

				{/* Filter by deadline */}
				<SelectField
					id="filter-due-date"
					label="Due date"
					options={DUE_DATE_FILTER_OPTIONS}
					value={filters.dueDate}
					onValueChange={(value) => updateFilter("dueDate", value)}
				/>

				{/* Sort tasks within each project group */}
				<SelectField
					id="task-sort"
					label="Sort by"
					options={TASK_SORT_OPTIONS}
					value={filters.sortBy}
					onValueChange={(value) => updateFilter("sortBy", value)}
				/>
			</div>
		</FilterToolbar>
	);
}
