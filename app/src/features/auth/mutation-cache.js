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
