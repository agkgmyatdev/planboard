import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

import { Input } from "./ui/input";
import { Label } from "./ui/label";

// Reusable form field with independent password visibility
export default function TextField({
	id,
	label,
	error,
	type,
	disabled,
	readOnly,
	className,
	...inputProps
}) {
	const [showPassword, setShowPassword] = useState(false);

	const isPassword = type === "password";
	const isLocked = Boolean(disabled || readOnly);

	// Reset visibility when the field becomes locked
	if (showPassword && isLocked) {
		setShowPassword(false);
	}

	const isVisible = isPassword && showPassword && !isLocked;

	return (
		<div className="flex flex-col gap-2">
			<Label htmlFor={id}>{label}</Label>

			{/* Keep the visibility button inside the input area */}
			<div
				className="relative"
				onBlur={(event) => {
					// Hide the password when focus leaves the field and its button
					if (
						isPassword &&
						!event.currentTarget.contains(event.relatedTarget)
					) {
						setShowPassword(false);
					}
				}}>
				<Input
					id={id}
					type={isVisible ? "text" : type}
					aria-invalid={error ? true : undefined}
					{...inputProps}
					disabled={disabled}
					readOnly={readOnly}
					aria-describedby={error ? `${id}-error` : undefined}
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

				{/* Use a static icon button without press or transition effects */}
				{isPassword && (
					<button
						type="button"
						className="absolute inset-y-0 right-1 my-auto flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-none animate-none"
						disabled={isLocked}
						aria-label={
							isVisible ? "Hide password" : "Show password"
						}
						aria-controls={id}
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

			{/* Preserve the existing field validation message */}
			{error ? (
				<p
					id={`${id}-error`}
					className="text-sm text-destructive">
					{error}
				</p>
			) : null}
		</div>
	);
}
