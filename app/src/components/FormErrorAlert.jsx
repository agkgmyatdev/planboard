import { cn } from "@/lib/utils";

// Keep form-level error announcements mounted between requests.
export default function FormErrorAlert({
	message = "",
	isPending = false,
	className,
}) {
	// Avoid announcing outdated errors during active requests.
	const error = isPending ? "" : message;

	return (
		<p
			role="alert"
			aria-atomic="true"
			className={cn(
				"min-w-0 wrap-break-word text-sm leading-relaxed text-destructive",

				error ? className : "sr-only",
			)}>
			{error}
		</p>
	);
}
