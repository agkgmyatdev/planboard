import {
	Dialog,
	DialogHeader,
	DialogTitle,
	DialogContent,
	DialogDescription,
} from "@/components/ui/dialog";
import { useCreateTask, useUpdateTask } from "./tasks-queries";
import TaskForm from "./TaskForm";

// Manage the task form dialog and its mutations
export default function TaskFormDialog({ open, onOpenChange, task }) {
	const createMutation = useCreateTask();
	const updateMutation = useUpdateTask();
	const isPending = createMutation.isPending || updateMutation.isPending;

	// Choose the correct mutation for create or edit mode
	async function saveTask(values) {
		if (task) {
			return updateMutation.mutateAsync({ id: task.id, values });
		}
        return createMutation.mutateAsync(values);
	}

	// Keep the dialog open while a mutation is pending
	function handleOpenChange(nextOpen) {
		if (isPending) return;
		onOpenChange(nextOpen);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={handleOpenChange}>
			<DialogContent
				className="max-h-[90svh] overflow-y-auto sm:max-w-lg"
				showCloseButton={!isPending}>
				<DialogHeader>
					<DialogTitle className="text-xl font-semibold tracking-tight">
						{task ? "Edit task" : "Create task"}
					</DialogTitle>
					<DialogDescription>
						{task
							? "Update your task details."
							: "Add a new task to your workspace."}
					</DialogDescription>
				</DialogHeader>
				{/* Mount a fresh form whenever the dialog opens */}
				{open ? (
					<TaskForm
						key={task?.id ?? "new"}
						task={task}
						onSave={saveTask}
						onDone={() => onOpenChange(false)}
						isPending={isPending}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
