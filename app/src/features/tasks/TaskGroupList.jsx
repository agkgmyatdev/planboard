import TaskProjectGroup from "./TaskProjectGroup";

import { sortTasks } from "./task-utils";

// Render the project-based task group collection.
export default function TaskGroupList({
	groups,
	filteredTasks,
	sortBy,
	onEdit,
	onDelete,
}) {
	// Index visible task IDs for efficient filtering.
	const visibleTaskIds = new Set(filteredTasks.map((task) => task.id));

	// Associate each group with its filtered and sorted tasks.
	const visibleGroups = groups
		.map((group) => ({
			group,

			visibleTasks: sortTasks(
				group.tasks.filter((task) => visibleTaskIds.has(task.id)),
				sortBy,
			),
		}))
		.filter(({ visibleTasks }) => visibleTasks.length > 0);

	return (
		<div className="flex min-w-0 flex-col gap-4">
			{/* Render project groups containing matching tasks */}
			{visibleGroups.map(({ group, visibleTasks }) => (
				<TaskProjectGroup
					key={group.id}
					group={group}
					visibleTasks={visibleTasks}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			))}
		</div>
	);
}
