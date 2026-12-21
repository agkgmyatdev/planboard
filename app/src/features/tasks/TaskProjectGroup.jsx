import { Card } from "@/components/ui/card";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { CaretDownIcon, FolderSimpleIcon } from "@phosphor-icons/react";
import TaskListItem from "./TaskListItem";

// Display an expandable project task group
export default function TaskProjectGroup({
	group,
	visibleTasks = group.tasks,
	onEdit,
	onDelete,
}) {
	// Count all tasks in the project group
	const totalTasks = group.tasks.length;

	// Count completed tasks regardless of the active filters
	const completedTasks = group.tasks.filter(
		(task) => task.status === "DONE",
	).length;

	return (
		<Card className="min-w-0 gap-0 border py-0 shadow-none ring-0">
			{/* Keep the project group expanded initially */}
			<Collapsible defaultOpen>
				{/* Accessible project group heading */}
				<h2>
					<CollapsibleTrigger asChild>
						<button
							type="button"
							className="group flex w-full min-w-0 items-center gap-3 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
							{/* Display the project icon and configured color */}
							<span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted">
								<FolderSimpleIcon
									weight="duotone"
									className="size-6 text-muted-foreground"
									style={{
										color:
											group.project?.color ?? undefined,
									}}
									aria-hidden="true"
								/>
								{/* Display the project name and task count */}
								<span className="min-w-0 flex-1 space-y-1">
									<span className="block wrap-break-word text-base font-semibold tracking-tight">
										{group.name}
									</span>
									<span className="block text-xs text-muted-foreground">
										{totalTasks}{" "}
										{totalTasks === 1 ? "task" : "tasks"}{" "}
										{" . "} {completedTasks} completed
									</span>
								</span>
								{/* Rotate the indicator when the group expands */}
								<CaretDownIcon
									aria-hidden="true"
									className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
								/>
							</span>
						</button>
					</CollapsibleTrigger>
				</h2>
				{/* Display project tasks when the group is expanded */}
				<CollapsibleContent
					forceMount
					className="border-t data-[state=closed]:hidden">
					{/* Render the project task collection */}
					<ul
						aria-label={`${group.name} tasks`}
						className="divide-y divide-border">
						{visibleTasks.map((task) => (
							<TaskListItem
								key={task.id}
								task={task}
								onEdit={onEdit}
								onDelete={onDelete}
							/>
						))}
					</ul>
					{/* Display an empty state when no task matches */}
					{visibleTasks.length === 0 && (
						<p className="p-4 text-center text-sm text-muted-foreground">
							No tasks match the current filters.
						</p>
					)}
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
