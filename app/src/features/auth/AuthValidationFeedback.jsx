// Announce authentication validation failures without repeating field errors.
export default function AuthValidationFeedback({
	errors = {},
	isPending = false,
}) {
	// Count field errors without including general authentication failures.
	const invalidCount = Object.entries(errors).filter(
		([field, error]) =>
			field !== "root" &&
			typeof error?.message === "string" &&
			error.message.length > 0,
	).length;

	// Avoid announcing outdated validation errors during authentication.
	let message = "";

	if (!isPending) {
		if (invalidCount === 1) {
			message = "One field needs attention. Review the marked field.";
		} else if (invalidCount > 1) {
			message = `${invalidCount} fields need attention. Review the marked fields.`;
		}
	}

	return (
		// Keep the status region mounted outside busy form content.
		<p
			data-slot="auth-validation-status"
			role="status"
			aria-atomic="true"
			className="sr-only">
			{message}
		</p>
	);
}
