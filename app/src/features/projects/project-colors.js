// Preserve the default color used by project cards and forms.
export const DEFAULT_PROJECT_COLOR = "#6366f1";

// Accept only six-digit hexadecimal project colors.
export function getProjectColor(value) {
	if (
		typeof value !== "string" ||
		value.length !== 7 ||
		!/^#[0-9a-fA-F]{6}$/.test(value)
	) {
		return undefined;
	}

	return value;
}
