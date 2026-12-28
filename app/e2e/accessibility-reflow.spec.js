import { test, expect } from "./fixtures/workspace.js";

test("keeps project deletion dialog accessible with enlarged text", async ({
	page,
	workspace,
}) => {
	// Open a workspace containing disposable project data.
	await workspace.signIn();

	const projectName = workspace.projects[0].name;

	// Open the project action menu.
	await page
		.getByRole("button", {
			name: `Actions for ${projectName}`,
			exact: true,
		})
		.click();

	// Open the deletion confirmation without deleting data.
	await page
		.getByRole("menuitem", {
			name: "Delete project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("alertdialog", {
		name: `Delete ${projectName}?`,
	});

	await expect(dialog).toBeVisible();

	// Simulate a small viewport and enlarged text.
	await page.setViewportSize({
		width: 320,
		height: 300,
	});

	await page.evaluate(() => {
		document.documentElement.style.fontSize = "200%";
	});

	// Verify that the dialog remains inside the viewport.
	await expect
		.poll(async () => {
			const bounds = await dialog.boundingBox();

			return Boolean(
				bounds &&
				bounds.x >= 0 &&
				bounds.y >= 0 &&
				bounds.x + bounds.width <= 320.5 &&
				bounds.y + bounds.height <= 300.5,
			);
		})
		.toBe(true);

	// Verify that overflowing content remains scrollable.
	await expect
		.poll(() =>
			dialog.evaluate(
				(element) => element.scrollHeight > element.clientHeight,
			),
		)
		.toBe(true);

	const title = dialog.getByRole("heading", {
		name: `Delete ${projectName}?`,
	});

	const cancel = dialog.getByRole("button", {
		name: "Cancel",
		exact: true,
	});

	const remove = dialog.getByRole("button", {
		name: "Delete",
		exact: true,
	});

	// Confirm that the title can be brought into view.
	await title.scrollIntoViewIfNeeded();

	await expect(title).toBeInViewport({
		ratio: 1,
	});

	// Confirm that keyboard focus brings each action into view.
	await remove.focus();

	await expect(remove).toBeFocused();

	await expect(remove).toBeInViewport({
		ratio: 1,
	});

	await cancel.focus();

	await expect(cancel).toBeFocused();

	await expect(cancel).toBeInViewport({
		ratio: 1,
	});

	// Cancel without sending a deletion request.
	await cancel.press("Enter");

	await expect(dialog).toBeHidden();

	expect(
		workspace.projectRequests.filter(({ method }) => method === "DELETE"),
	).toEqual([]);
});
