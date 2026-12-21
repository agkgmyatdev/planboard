import TaskProjectGroup from "./TaskProjectGroup";

// Render the project-based task group collection
export default function TaskGroupList({
	groups,
	filteredTasks,
	onEdit,
	onDelete,
}) {
	// Index visible task IDs for efficient filtering
	const visibleTaskIds = new Set(filteredTasks.map((task) => task.id));

	// Associate each full group with its matching visible tasks
	const visibleGroups = groups
		.map((group) => ({
			group,
			visibleTasks: group.tasks.filter((task) =>
				visibleTaskIds.has(task.id),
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
