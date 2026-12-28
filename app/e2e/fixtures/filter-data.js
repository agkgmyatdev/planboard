// Use a fixed date for deterministic deadline tests.
export const FILTER_NOW = "2026-01-15T12:00:00.000Z";

function id(number) {
	return `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
}

function project(number, name, description, day) {
	const timestamp = `2026-01-0${day}T00:00:00.000Z`;

	return {
		id: id(number),
		name,
		description,
		color: "#6366f1",
		createdAt: timestamp,
		updatedAt: timestamp,
	};
}

function task(
	number,
	title,
	description,
	projectId,
	status,
	priority,
	dueDate,
	day,
) {
	const timestamp = `2026-01-0${day}T00:00:00.000Z`;

	return {
		id: id(number),
		title,
		description,
		projectId,
		status,
		priority,
		dueDate: dueDate ? `${dueDate}T00:00:00.000Z` : null,
		createdAt: timestamp,
		updatedAt: timestamp,
	};
}

// Return fresh records for every test.
export function seedFilterWorkspace(workspace) {
	workspace.projects = [
		project(1, "Alpha Launch", "Release planning", 2),
		project(2, "Beta Website", "Responsive redesign", 3),
		project(3, "Delta Research", "Market analysis", 1),
		project(4, "Gamma Archive", "Future documents", 4),
	];

	workspace.tasks = [
		task(
			11,
			"Publish release",
			"Launch announcement",
			id(1),
			"DONE",
			"MEDIUM",
			"2026-01-10",
			1,
		),
		task(
			12,
			"Draft copy",
			"Marketing text",
			id(2),
			"TODO",
			"HIGH",
			"2026-01-14",
			1,
		),
		task(
			13,
			"Build layout",
			"Responsive screens",
			id(2),
			"IN_PROGRESS",
			"MEDIUM",
			"2026-01-15",
			3,
		),
		task(
			14,
			"Audit accessibility",
			"Keyboard navigation",
			id(2),
			"DONE",
			"LOW",
			"2026-01-13",
			2,
		),
		task(
			15,
			"Research competitors",
			"Market notes",
			id(3),
			"TODO",
			"LOW",
			"2026-01-16",
			4,
		),
		task(
			16,
			"Organize notes",
			"Personal workspace",
			null,
			"TODO",
			"MEDIUM",
			null,
			5,
		),
	];
}
