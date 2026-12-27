import { useId } from "react";

import { Label } from "./ui/label";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";

// Reusable accessible selection field.
export default function SelectField({
	id,
	name,
	label,
	options = [],
	value,
	onValueChange,
	onBlur,
	ref,
	placeholder = "Select an option",
	error,
	disabled = false,
	required = false,
	"aria-describedby": describedBy,
	"aria-invalid": invalid,
}) {
	// Preserve an explicit ID or generate a stable field ID.
	const generatedId = useId();

	const fieldId = id ?? generatedId;

	const errorId = `${fieldId}-error`;

	// Combine existing help text and validation errors.
	const descriptionIds =
		[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") ||
		undefined;

	return (
		<div className="flex min-w-0 flex-col gap-2">
			{/* Associate the label with the select trigger. */}
			<Label htmlFor={fieldId}>{label}</Label>

			<Select
				name={name}
				value={value ?? ""}
				onValueChange={onValueChange}
				disabled={disabled}
				required={required}>
				<SelectTrigger
					id={fieldId}
					ref={ref}
					onBlur={onBlur}
					aria-invalid={error ? true : invalid}
					aria-describedby={descriptionIds}
					className="w-full min-w-0 rounded-lg bg-card px-3 data-[size=default]:h-11">
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>

				{/* Render available dropdown options. */}
				<SelectContent
					position="popper"
					align="start"
					className="min-w-(--radix-select-trigger-width) bg-popover">
					{options.map((option) => (
						<SelectItem
							key={option.value}
							value={option.value}
							disabled={option.disabled}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			{/* Keep the live region mounted for dynamic errors. */}
			<p
				id={errorId}
				aria-live="polite"
				aria-atomic="true"
				className={error ? "text-sm text-destructive" : "sr-only"}>
				{error ?? ""}
			</p>
		</div>
	);
}
