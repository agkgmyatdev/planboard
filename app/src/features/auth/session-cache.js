// Scope the profile cache to a single Firebase identity.
export function sessionKey(uid) {
	return ["session", uid ?? null];
}

// Remove all private queries except the incoming identity's profile.
export function clearPreviousSessionQueries(queryClient, uid) {
	queryClient.removeQueries({
		predicate: ({ queryKey }) =>
			uid == null || queryKey[0] !== "session" || queryKey[1] !== uid,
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
