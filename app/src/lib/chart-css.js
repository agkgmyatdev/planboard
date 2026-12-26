// Restrict dynamic CSS to supported identifiers and colors.
const identifier = /^[a-zA-Z0-9_-]+$/;

const colorPattern =
	/^(?:#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|var\(--[a-zA-Z0-9_-]+\))$/;

// Define supported chart themes.
const themes = {
	light: "",
	dark: ".dark ",
};

// Generate validated chart CSS declarations.
export function buildChartCss(id, config) {
	if (typeof id !== "string" || !identifier.test(id)) {
		return "";
	}

	return Object.entries(themes)
		.map(([theme, prefix]) => {
			const declarations = Object.entries(config)
				.filter(([key]) => identifier.test(key))
				.flatMap(([key, item]) => {
					const color = item.theme?.[theme] ?? item.color;

					return typeof color === "string" && colorPattern.test(color)
						? [`  --color-${key}: ${color};`]
						: [];
				});

			return declarations.length
				? `${prefix}[data-chart="${id}"] {\n${declarations.join("\n")}\n}`
				: "";
		})
		.filter(Boolean)
		.join("\n");
}
