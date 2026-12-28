// Assign an opaque cache ID to each verified Firebase user instance.
const profileInstances = new WeakMap();

let nextProfileInstance = 0;

// Scope profile data to both the UID and the Firebase user instance.
export function sessionKey(firebaseUser) {
	if (
		typeof firebaseUser?.uid !== "string" ||
		!firebaseUser.uid ||
		firebaseUser.emailVerified !== true
	) {
		return ["session", null, null];
	}

	if (!profileInstances.has(firebaseUser)) {
		profileInstances.set(firebaseUser, ++nextProfileInstance);
	}

	return ["session", firebaseUser.uid, profileInstances.get(firebaseUser)];
}

// Remove all obsolete queries except the exact incoming profile.
export function clearPreviousSessionQueries(queryClient, incomingKey = null) {
	queryClient.removeQueries({
		predicate: ({ queryKey }) =>
			!incomingKey ||
			queryKey.length !== incomingKey.length ||
			!queryKey.every((part, index) => part === incomingKey[index]),
	});
}

// Remove cached mutations belonging to private resources.
export function clearPrivateMutations(queryClient) {
	const cache = queryClient.getMutationCache();

	const mutations = cache.findAll({
		mutationKey: ["private"],
	});

	for (const mutation of mutations) {
		cache.remove(mutation);
	}
}
