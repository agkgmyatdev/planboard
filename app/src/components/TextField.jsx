import { useId, useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import { Input } from "./ui/input";
import { Label } from "./ui/label";

// Reusable accessible form field with independent password visibility.
export default function TextField({
	id,
	label,
	error,
	type,
	disabled,
	readOnly,
	className,
	required = false,
	announceError = true,
	"aria-describedby": describedBy,
	"aria-invalid": invalid,
	...inputProps
}) {
	const [showPassword, setShowPassword] = useState(false);

	// Preserve an explicit ID or generate a stable field ID.
	const generatedId = useId();

	const fieldId = id ?? generatedId;

	const errorId = `${fieldId}-error`;

	// Keep caller-supplied help text associated with validation errors.
	const descriptionIds =
		[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") ||
		undefined;

	const isPassword = type === "password";

	const isLocked = Boolean(disabled || readOnly);

	// Reset visibility when the field becomes locked.
	if (showPassword && isLocked) {
		setShowPassword(false);
	}

	const isVisible = isPassword && showPassword && !isLocked;

	return (
		<div className="flex flex-col gap-2">
			<Label htmlFor={fieldId}>{label}</Label>

			{/* Keep the visibility button inside the input area. */}
			<div
				className="relative"
				onBlur={(event) => {
					// Hide the password when focus leaves the field.
					if (
						isPassword &&
						!event.currentTarget.contains(event.relatedTarget)
					) {
						setShowPassword(false);
					}
				}}>
				<Input
					id={fieldId}
					type={isVisible ? "text" : type}
					{...inputProps}
					aria-invalid={error ? true : invalid}
					required={required}
					disabled={disabled}
					readOnly={readOnly}
					aria-describedby={descriptionIds}
					{...(isPassword && {
						autoCapitalize: "none",
						autoCorrect: "off",
						spellCheck: false,
					})}
					className={cn(
						"h-11 rounded-lg bg-card px-3",

						isPassword && "pr-12",

						className,
					)}
				/>

				{/* Use a static password visibility button. */}
				{isPassword && (
					<button
						type="button"
						className="absolute inset-y-0 right-1 my-auto flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-none animate-none"
						disabled={isLocked}
						aria-label={
							isVisible ? "Hide password" : "Show password"
						}
						aria-controls={fieldId}
						onClick={() => setShowPassword((visible) => !visible)}>
						{isVisible ? (
							<EyeSlashIcon
								aria-hidden="true"
								className="size-5"
							/>
						) : (
							<EyeIcon
								aria-hidden="true"
								className="size-5"
							/>
						)}
					</button>
				)}
			</div>

			{/* Preserve error descriptions without redundant announcements. */}
			<p
				id={errorId}
				aria-live={announceError ? "polite" : undefined}
				aria-atomic={announceError ? true : undefined}
				className={error ? "text-sm text-destructive" : "sr-only"}>
				{error ?? ""}
			</p>
		</div>
	);
}
