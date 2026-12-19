import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createTask,
	deleteTask,
	fetchTask,
	fetchTasks,
	updateTask,
} from "./tasks-api";

// Root cache key for all task-related queries
export const TASKS_KEY = ["tasks"];

// Cache key for the task list
const TASKS_LIST_KEY = [...TASKS_KEY, "list"];

// Generate a unique cache key for each task
const taskDetailKey = (id) => [...TASKS_KEY, "detail", id];

// Fetch and cache the authenticated user's task list
export function useTasks() {
	return useQuery({
		queryKey: TASKS_LIST_KEY,
		queryFn: fetchTasks,
	});
}

// Fetch the details of a single task
export function useTask(id) {
	return useQuery({
		queryKey: taskDetailKey(id),
		queryFn: () => fetchTask(id),
		enabled: Boolean(id),
	});
}

// Invalidate task queries after a successful mutation
function useRefreshTasks() {
	const queryClient = useQueryClient();

	return () => queryClient.invalidateQueries({ queryKey: TASKS_KEY });
}

// Create a task and refresh cached task data
export function useCreateTask() {
	const refresh = useRefreshTasks();

	return useMutation({ mutationFn: createTask, onSuccess: refresh });
}

// Update a task and refresh cached task data
export function useUpdateTask() {
	const refresh = useRefreshTasks();

	return useMutation({ mutationFn: updateTask, onSuccess: refresh });
}

// Delete a task and refresh cached task data
export function useDeleteTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: deleteTask,
		onSuccess: async () => {
			await Promise.all([
				refresh(),
				queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
			]);
		},
	});
}
