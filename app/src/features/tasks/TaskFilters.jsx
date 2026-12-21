import { Button } from "@/components/ui/button";
import {ALL,
	NO_PROJECT,
	PRIORITY_OPTIONS,
	STATUS_OPTIONS,
	TASK_FILTER_DEFAULTS,
} from "./task-constants";
import { hasActiveTaskFilters } from "./task-utils";
import {
	ArrowCounterClockwiseIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/SelectField";

// Controlled filters for the task list
export default function TaskFilters({ filters, onChange, projects = [] }) {
	// Build project options from the current project list
	const projectOptions = [
		{ value: ALL, label: "All projects" },
		{ value: NO_PROJECT, label: "No project" },
		...projects.map((project) => ({
			value: project.id,
			label: project.name,
		})),
	];

	// Update one filter while preserving the remaining filters
	function updateFilter(key, value) {
		onChange({
			...filters,
			[key]: value,
		});
	}

	// Restore all filters to their initial values
	function resetFilter() {
		onChange({ ...TASK_FILTER_DEFAULTS });
	}

	return (
		<div className="flex min-w-0 flex-col gap-4">
			<div className="flex items-center justify-between gap-3">
				<h2 className="text-sm font-medium">Filters</h2>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={resetFilter}
					disabled={!hasActiveTaskFilters(filters)}>
					<ArrowCounterClockwiseIcon aria-hidden="true" />
					Reset
				</Button>
			</div>

			{/* Responsive filter controls */}
			<div className="flex min-w-0 flex-col gap-2">
				<Label htmlFor="task-search">Search</Label>
				<div className="relative">
					<MagnifyingGlassIcon
						className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
						aria-hidden="true"
					/>
					<Input
						id="task-search"
						type="search"
						placeholder="Search tasks..."
						value={filters.search}
						onChange={(event) =>
							updateFilter("search", event.target.value)
						}
						className="h-11 rounded-lg bg-card pl-9"
					/>
				</div>
			</div>
			<SelectField
				id="filter-status"
				label="Status"
				options={[
					{ value: ALL, label: "All statuses" },
					...STATUS_OPTIONS,
				]}
				value={filters.status}
				onValueChange={(value) => updateFilter("status", value)}
			/>
			<SelectField
				id="filter-priority"
				label="Priority"
				options={[
					{ value: ALL, label: "All priorities" },
					...PRIORITY_OPTIONS,
				]}
				value={filters.priority}
				onValueChange={(value) => updateFilter("priority", value)}
			/>
			<SelectField
				id="filter-project"
				label="Project"
				options={projectOptions}
				value={filters.projectId}
				onValueChange={(value) => updateFilter("projectId", value)}
			/>
		</div>
	);
}
