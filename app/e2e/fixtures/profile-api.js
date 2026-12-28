// Handle profile requests using only the current test's data.
export async function handleProfileRequest(route, workspace, respond) {
	const request = route.request();
	const method = request.method();

	// Return the current user's profile.
	if (method === "GET") {
		workspace.profileRequests.push({ method });

		return respond(route, 200, {
			user: workspace.profile,
		});
	}

	// Update the current user's profile.
	if (method === "PATCH") {
		const body = request.postDataJSON();

		workspace.profileRequests.push({
			method,
			body,
		});

		// Accept only the supported profile field.
		if (
			!body ||
			Object.keys(body).length !== 1 ||
			typeof body.name !== "string" ||
			body.name.trim().length < 1 ||
			body.name.trim().length > 50
		) {
			return respond(route, 400, {
				message: "Invalid profile",
			});
		}

		workspace.profile = {
			...workspace.profile,
			name: body.name.trim(),
		};

		return respond(route, 200, {
			user: workspace.profile,
		});
	}

	// Block unexpected request methods.
	return route.abort("blockedbyclient");
}
