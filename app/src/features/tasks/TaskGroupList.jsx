import { memo, useMemo } from "react";

import TaskProjectGroup from "./TaskProjectGroup";

import { getVisibleTaskGroups } from "./task-utils";

// Render the project-based task group collection.
function TaskGroupList({
	groups,
	filteredTasks,
	sortBy,
	now,
	onEdit,
	onDelete,
}) {
	// Recalculate visibility and sorting only when inputs change.
	const visibleGroups = useMemo(
		() => getVisibleTaskGroups(groups, filteredTasks, sortBy),
		[groups, filteredTasks, sortBy],
	);

	return (
		<div className="flex min-w-0 flex-col gap-3">
			{/* Render project groups containing matching tasks. */}
			{visibleGroups.map(({ group, visibleTasks }) => (
				<TaskProjectGroup
					key={group.id}
					group={group}
					visibleTasks={visibleTasks}
					now={now}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			))}
		</div>
	);
}

// Skip unnecessary renders when props remain unchanged.
export default memo(TaskGroupList);
