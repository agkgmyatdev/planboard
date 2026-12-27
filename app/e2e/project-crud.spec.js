import { test, expect } from "./fixtures/workspace.js";

const projectName = "Website redesign";

// Locate a project by its exact name.
function projectText(page, name = projectName) {
	return page.getByText(name, {
		exact: true,
	});
}

// Open a project action from its dropdown menu.
async function openProjectAction(page, action) {
	await page
		.getByRole("button", {
			name: `Actions for ${projectName}`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();
}

// Wait for a successful resource list refresh.
function waitForList(page, path = "/api/projects") {
	return page.waitForResponse(
		(response) =>
			new URL(response.url()).pathname === path &&
			response.request().method() === "GET" &&
			response.status() === 200,
	);
}

// Return only project write requests.
function writes(workspace) {
	return workspace.projectRequests.filter(({ method }) => method !== "GET");
}

// Open the authenticated workspace.
async function openWorkspace(page, workspace) {
	await workspace.signIn();

	await expect(projectText(page)).toBeVisible();
}

// Test 1: Read and expand an existing project.
test("expands an existing project", async ({ page, workspace }) => {
	await openWorkspace(page, workspace);

	const trigger = page
		.getByRole("heading", {
			name: /Website redesign/,
		})
		.getByRole("button");

	// Verify the initial collapsed state.
	await expect(trigger).toHaveAttribute("aria-expanded", "false");

	await trigger.click();

	// Verify expanded project details.
	await expect(trigger).toHaveAttribute("aria-expanded", "true");

	await expect(page.getByText("A disposable test project.")).toBeVisible();
});

// Test 2: Create a project.
test("creates a project and refreshes the project list", async ({
	page,
	workspace,
}) => {
	await openWorkspace(page, workspace);

	await page
		.getByRole("button", {
			name: "New project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
	});

	// Enter project information.
	await dialog.getByLabel("Project name").fill("Mobile design");

	await dialog.getByLabel(/Description/).fill("Design mobile screens.");

	await dialog
		.getByRole("button", {
			name: "Blue",
			exact: true,
		})
		.click();

	// Register the response listener before submission.
	const refreshed = waitForList(page);

	await dialog
		.getByRole("button", {
			name: "Create project",
			exact: true,
		})
		.click();

	await refreshed;

	// Verify the updated interface.
	await expect(dialog).toBeHidden();

	await expect(projectText(page, "Mobile design")).toBeVisible();

	await projectText(page, "Mobile design").click();

	await expect(page.getByText("Design mobile screens.")).toBeVisible();

	// Verify the stored project data.
	expect(workspace.projects).toContainEqual(
		expect.objectContaining({
			name: "Mobile design",
			description: "Design mobile screens.",
			color: "#3b82f6",
		}),
	);

	// Verify exactly one create request.
	expect(writes(workspace)).toEqual([
		{
			method: "POST",
			pathname: "/api/projects",
		},
	]);
});

// Test 3: Edit an existing project.
test("edits a project and refreshes the project list", async ({
	page,
	workspace,
}) => {
	await openWorkspace(page, workspace);

	const id = workspace.projects[0].id;

	await openProjectAction(page, "Edit project");

	const dialog = page.getByRole("dialog", {
		name: "Edit project",
	});

	// Verify existing form values.
	await expect(dialog.getByLabel("Project name")).toHaveValue(projectName);

	await expect(dialog.getByLabel(/Description/)).toHaveValue(
		"A disposable test project.",
	);

	// Update the project information.
	await dialog.getByLabel("Project name").fill("Updated website");

	await dialog.getByLabel(/Description/).fill("");

	await dialog
		.getByRole("button", {
			name: "Green",
			exact: true,
		})
		.click();

	const refreshed = waitForList(page);

	await dialog
		.getByRole("button", {
			name: "Save changes",
			exact: true,
		})
		.click();

	await refreshed;

	// Verify that the project has been updated.
	await expect(dialog).toBeHidden();

	await expect(projectText(page)).toHaveCount(0);

	await expect(projectText(page, "Updated website")).toBeVisible();

	// Verify the original ID and updated fields.
	expect(workspace.projects[0]).toMatchObject({
		id,
		name: "Updated website",
		description: null,
		color: "#10b981",
	});

	// Verify exactly one update request.
	expect(writes(workspace)).toEqual([
		{
			method: "PATCH",
			pathname: `/api/projects/${id}`,
		},
	]);
});

// Test 4: Delete a project and its associated tasks.
test("deletes a project and refreshes projects and tasks", async ({
	page,
	workspace,
}) => {
	const id = workspace.projects[0].id;

	// Seed related and independent tasks.
	workspace.tasks = [
		{
			id: "related-task",
			projectId: id,
			title: "Related task",
			status: "DONE",
		},
		{
			id: "other-task",
			projectId: null,
			title: "Independent task",
			status: "TODO",
		},
	];

	await openWorkspace(page, workspace);

	// Verify the associated task is reflected in the UI.
	await expect(page.getByText("1 of 1 tasks completed")).toBeVisible();

	await openProjectAction(page, "Delete project");

	const dialog = page.getByRole("alertdialog", {
		name: `Delete ${projectName}?`,
	});

	await expect(dialog).toBeVisible();

	// Listen for both resource refreshes.
	const refreshedProjects = waitForList(page);

	const refreshedTasks = waitForList(page, "/api/tasks");

	await dialog
		.getByRole("button", {
			name: "Delete",
			exact: true,
		})
		.click();

	await Promise.all([refreshedProjects, refreshedTasks]);

	// Verify the empty project state.
	await expect(dialog).toBeHidden();

	await expect(
		page.getByRole("heading", {
			name: "No projects yet",
		}),
	).toBeVisible();

	expect(workspace.projects).toEqual([]);

	// Ensure unrelated tasks remain unchanged.
	expect(workspace.tasks.map((task) => task.id)).toEqual(["other-task"]);

	// Verify exactly one delete request.
	expect(writes(workspace)).toEqual([
		{
			method: "DELETE",
			pathname: `/api/projects/${id}`,
		},
	]);
});

// Test 5: Cancel project deletion.
test("cancels deletion without changing data", async ({ page, workspace }) => {
	await openWorkspace(page, workspace);

	// Preserve the original project data.
	const original = structuredClone(workspace.projects);

	await openProjectAction(page, "Delete project");

	const dialog = page.getByRole("alertdialog", {
		name: `Delete ${projectName}?`,
	});

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	// Verify the original project remains available.
	await expect(dialog).toBeHidden();

	await expect(projectText(page)).toBeVisible();

	expect(workspace.projects).toEqual(original);

	// Cancellation must not send a write request.
	expect(writes(workspace)).toEqual([]);
});

// Test 6: Reject invalid project form values.
test("rejects an empty project name before sending a request", async ({
	page,
	workspace,
}) => {
	await openWorkspace(page, workspace);

	await page
		.getByRole("button", {
			name: "New project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
	});

	// Submit the form without a project name.
	await dialog
		.getByRole("button", {
			name: "Create project",
			exact: true,
		})
		.click();

	// Verify the frontend validation message.
	await expect(
		dialog.getByText("Name must be at least 1 character"),
	).toBeVisible();

	// Invalid forms must not reach the API.
	expect(writes(workspace)).toEqual([]);

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();
});
