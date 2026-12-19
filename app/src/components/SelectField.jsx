import { SelectTrigger, SelectValue } from "radix-ui/select";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem } from "./ui/select";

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
}) {
	return (
		<div className="flex min-w-0 flex-col gap-2">
			<Label htmlFor={id}>{label}</Label>
			<Select
				name={name}
				value={value ?? ""}
				onValueChange={onValueChange}
				disabled={disabled}>
				<SelectTrigger
					id={id}
					ref={ref}
					onBlur={onBlur}
					aria-invalid={error ? true : undefined}
					aria-describedby={error ? `${id}-error` : undefined}
					className="w-full min-w-0 rounded-lg bg-card px-3 data-[size=default]:h-11">
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				{/* Render available dropdown options */}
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
			{/* Display the field validation error */}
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
