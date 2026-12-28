import { test, expect } from "./fixtures/workspace.js";

import { installApiFault, INTERNAL_MESSAGE } from "./fixtures/api-faults.js";

import { seedFilterWorkspace } from "./fixtures/filter-data.js";

const originalProject = "Website redesign";

const projectPath = "/api/projects";

// Open an authenticated project workspace.
async function openProjects(page, workspace) {
	await workspace.signIn("/projects");

	await expect(
		page.getByText(originalProject, {
			exact: true,
		}),
	).toBeVisible();
}

// Open the project creation dialog.
async function openCreateProject(page, name) {
	await page
		.getByRole("button", {
			name: "New project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
	});

	await dialog.getByLabel("Project name").fill(name);

	return dialog;
}

// Return successful mock-handler write requests.
function writes(workspace) {
	return workspace.projectRequests.filter(({ method }) => method !== "GET");
}

// Prevent server information exposure and account deletion.
test.afterEach(async ({ page, workspace }) => {
	await expect(
		page.getByText(INTERNAL_MESSAGE, {
			exact: false,
		}),
	).toHaveCount(0);

	expect(workspace.accountRequests).toEqual([]);
});

// Test 1–5: Verify read failure and recovery behavior.
for (const [status, count] of [
	[403, 1],
	[429, 1],
	[500, 1],
	[503, 2],
	[0, 2],
]) {
	test(`recovers project reads after failure ${status || "network"}`, async ({
		page,
		workspace,
	}) => {
		const fault = await installApiFault(page, {
			pathname: projectPath,
			status,
		});

		await workspace.signIn("/projects");

		// Display a real error instead of an empty resource state.
		await expect(
			page.getByRole("heading", {
				name: "Could not load projects",
			}),
		).toBeVisible();

		await expect(
			page.getByRole("heading", {
				name: "No projects yet",
			}),
		).toHaveCount(0);

		// Verify the expected automatic retry count.
		expect(fault.attempts).toHaveLength(count);

		// Restore the API.
		fault.recover();

		// Recover through an explicit user action.
		await page
			.getByRole("button", {
				name: "Try again",
				exact: true,
			})
			.click();

		await expect(
			page.getByText(originalProject, {
				exact: true,
			}),
		).toBeVisible();

		await expect(
			page.getByRole("heading", {
				name: "Could not load projects",
			}),
		).toHaveCount(0);

		expect(
			workspace.projectRequests.filter(({ method }) => method === "GET"),
		).toHaveLength(1);

		expect(writes(workspace)).toEqual([]);
	});
}

// Test 6: Recover a failed task collection.
test("recovers task reads after a service failure", async ({
	page,
	workspace,
}) => {
	seedFilterWorkspace(workspace);

	const fault = await installApiFault(page, {
		pathname: "/api/tasks",
		status: 503,
	});

	await workspace.signIn("/tasks");

	await expect(
		page.getByRole("heading", {
			name: "Could not load tasks",
		}),
	).toBeVisible();

	expect(fault.attempts).toHaveLength(2);

	fault.recover();

	await page
		.getByRole("button", {
			name: "Try again",
			exact: true,
		})
		.click();

	await expect(
		page.getByRole("checkbox", {
			name: "Complete Draft copy",
		}),
	).toBeVisible();

	expect(workspace.taskRequests.every(({ method }) => method === "GET")).toBe(
		true,
	);
});

// Test 7–9: Preserve input after failed mutations.
for (const [status, message] of [
	[401, "Your session is invalid or expired. Please log in again."],
	[
		503,
		"Service temporarily unavailable. Check the operation status before trying again.",
	],
	[
		0,
		"Connection failed. The request result could not be confirmed. Check your connection and current status before trying again.",
	],
]) {
	test(`preserves project input after failed write ${status || "network"}`, async ({
		page,
		workspace,
	}) => {
		await openProjects(page, workspace);

		const fault = await installApiFault(page, {
			pathname: projectPath,
			method: "POST",
			status,
		});

		const dialog = await openCreateProject(page, "Recovery project");

		await dialog
			.getByRole("button", {
				name: "Create project",
			})
			.click();

		// Display the sanitized API error.
		await expect(dialog.getByRole("alert")).toHaveText(message);

		// Preserve the user's entered data.
		await expect(dialog.getByLabel("Project name")).toHaveValue(
			"Recovery project",
		);

		await expect(
			dialog.getByRole("button", {
				name: "Create project",
			}),
		).toBeEnabled();

		// Prevent automatic replay of failed writes.
		expect(fault.attempts).toHaveLength(1);

		expect(writes(workspace)).toEqual([]);

		expect(workspace.projects).toHaveLength(1);

		// Here the mock guarantees that the first write was not applied.
		fault.recover();

		await dialog
			.getByRole("button", {
				name: "Create project",
			})
			.click();

		await expect(dialog).toBeHidden();

		await expect(
			page.getByText("Recovery project", {
				exact: true,
			}),
		).toBeVisible();

		// Confirm exactly one successful resource creation.
		expect(writes(workspace)).toHaveLength(1);

		expect(workspace.projects).toHaveLength(2);
	});
}

// Test 10: Prevent untrusted server error exposure.
test("sanitizes server field errors and keeps the form open", async ({
	page,
	workspace,
}) => {
	await openProjects(page, workspace);

	const fault = await installApiFault(page, {
		pathname: projectPath,

		method: "POST",

		status: 400,

		body: {
			message: INTERNAL_MESSAGE,

			errors: {
				name: [INTERNAL_MESSAGE],

				password: [INTERNAL_MESSAGE],
			},
		},
	});

	const dialog = await openCreateProject(page, "Rejected project");

	await dialog
		.getByRole("button", {
			name: "Create project",
		})
		.click();

	// Display a trusted local validation message.
	await expect(
		dialog.getByText("Enter a valid name.", {
			exact: true,
		}),
	).toBeVisible();

	await expect(dialog.getByLabel("Project name")).toHaveAttribute(
		"aria-invalid",
		"true",
	);

	// Preserve the editable project name.
	await expect(dialog.getByLabel("Project name")).toHaveValue(
		"Rejected project",
	);

	expect(fault.attempts).toHaveLength(1);

	expect(workspace.projects).toHaveLength(1);

	await dialog
		.getByRole("button", {
			name: "Cancel",
		})
		.click();

	await expect(dialog).toBeHidden();
});

// Test 11: Preserve existing cached data.
test("preserves cached projects after a failed background refresh", async ({
	page,
	workspace,
}) => {
	await openProjects(page, workspace);

	// Fail only subsequent project reads.
	const fault = await installApiFault(page, {
		pathname: projectPath,
		status: 503,
	});

	// Allow the project creation itself to succeed.
	const dialog = await openCreateProject(page, "Saved project");

	await dialog
		.getByRole("button", {
			name: "Create project",
		})
		.click();

	await expect(dialog).toBeHidden();

	// Keep cached data visible during refresh failure.
	await expect(
		page.getByText("Showing cached projects. Refresh failed.", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByText(originalProject, {
			exact: true,
		}),
	).toBeVisible();

	expect(fault.attempts).toHaveLength(2);

	expect(writes(workspace)).toHaveLength(1);

	// Recover the background query.
	fault.recover();

	await page
		.getByRole("button", {
			name: "Retry",
			exact: true,
		})
		.click();

	await expect(
		page.getByText("Saved project", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		page.getByText("Showing cached projects. Refresh failed.", {
			exact: true,
		}),
	).toHaveCount(0);

	// Retry only the read, not the original write.
	expect(writes(workspace)).toHaveLength(1);
});

// Test 12: Prevent overlapping submissions.
test("locks pending project submission and prevents dialog dismissal", async ({
	page,
	workspace,
}) => {
	await openProjects(page, workspace);

	// Control when the API response becomes available.
	let release;

	const wait = new Promise((resolve) => {
		release = resolve;
	});

	const fault = await installApiFault(page, {
		pathname: projectPath,

		method: "POST",

		status: 503,

		wait,
	});

	const dialog = await openCreateProject(page, "Pending project");
	const saveProgress = dialog.locator('[data-slot="project-save-progress"]');

	try {
		await dialog
			.getByRole("button", {
				name: "Create project",
			})
			.click();

		// Wait for the intercepted write request.
		await expect.poll(() => fault.attempts.length).toBe(1);

		// Wait for the dialog's mutation pending state.
		await expect(saveProgress).toHaveText("Saving project...");

		// Disable submission while the request is pending.
		await expect(
			dialog.getByRole("button", {
				name: "Saving...",
			}),
		).toBeDisabled();

		await expect(
			dialog.getByRole("button", {
				name: "Cancel",
			}),
		).toBeDisabled();

		await expect(dialog.getByLabel("Project name")).toBeDisabled();

		// Prevent accidental keyboard dismissal.
		await page.keyboard.press("Escape");

		// Verify the dialog remains logically open.
		await expect(dialog).toHaveAttribute("data-state", "open");

		// Confirm the mutation remains pending.
		await expect(saveProgress).toHaveText("Saving project...");
	} finally {
		// Always release the pending response.
		release();
	}

	// Restore the form after the request fails.
	await expect(dialog.getByRole("alert")).toContainText(
		"Service temporarily unavailable.",
	);

	await expect(
		dialog.getByRole("button", {
			name: "Create project",
		}),
	).toBeEnabled();

	// Allow dismissal after the failed request settles.
	await dialog
		.getByRole("button", {
			name: "Cancel",
		})
		.click();

	await expect(dialog).toBeHidden();

	// Prevent automatic replay of the failed write.
	expect(fault.attempts).toHaveLength(1);

	expect(writes(workspace)).toEqual([]);
});

// Test 13: Verify browser network status notifications.
test("shows offline warning and clears it on reconnection", async ({
	page,
	context,
	workspace,
}) => {
	await openProjects(page, workspace);

	try {
		// Simulate a disconnected browser.
		await context.setOffline(true);

		await expect(
			page.getByText("You're offline", {
				exact: true,
			}),
		).toBeVisible();

		// Preserve existing project data while offline.
		await expect(
			page.getByText(originalProject, {
				exact: true,
			}),
		).toBeVisible();
	} finally {
		// Always restore the browser's connectivity.
		await context.setOffline(false);
	}

	// Dismiss the offline notification after reconnection.
	await expect(
		page.getByText("You're offline", {
			exact: true,
		}),
	).toHaveCount(0);

	await expect(
		page.getByText(originalProject, {
			exact: true,
		}),
	).toBeVisible();

	expect(writes(workspace)).toEqual([]);
});
