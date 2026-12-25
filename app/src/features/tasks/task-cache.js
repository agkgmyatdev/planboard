import { taskKeys } from "../../lib/user-query-keys.js";

// Synchronize the saved task within one identity's list and detail caches.
export function syncTaskCache(queryClient, uid, updatedTask) {
	// Update the task inside the owner's cached list.
	queryClient.setQueryData(taskKeys.list(uid), (tasks) =>
		tasks?.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
	);

	// Synchronize the owner's individual task detail.
	queryClient.setQueryData(taskKeys.detail(uid, updatedTask.id), updatedTask);
}
