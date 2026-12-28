// Expand advanced filters using the accessible toggle.
export async function openFilters(page) {
	const button = page.getByRole("button", {
		name: /^Filters/,
	});

	if ((await button.getAttribute("aria-expanded")) !== "true") {
		await button.click();
	}
}

// Select a Radix option rendered in a portal.
export async function selectFilter(page, label, option) {
	await page.getByRole("combobox", { name: label, exact: true }).click();

	await page.getByRole("option", { name: option, exact: true }).click();
}
