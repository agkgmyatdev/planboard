// Keep every private resource key scoped to its Firebase UID.
export const projectKeys = {
	all: (uid) => ["projects", uid ?? null],

	list: (uid) => [...projectKeys.all(uid), "list"],
};

export const taskKeys = {
	all: (uid) => ["tasks", uid ?? null],

	list: (uid) => [...taskKeys.all(uid), "list"],

	detail: (uid, id) => [...taskKeys.all(uid), "detail", id ?? null],
};
