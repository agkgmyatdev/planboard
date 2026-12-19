import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function TextField({ id, label, error, ...inputProps }) {
	return (
		<div className="flex flex-col gap-2">
			<Label htmlFor={id}>{label}</Label>
			<Input
				id={id}
				aria-invalid={error ? true : undefined}
				{...inputProps}
				aria-describedby={error ? `${id}-error` : undefined}
				className="h-11 rounded-lg bg-card px-3"
			/>
			{error ? <p id={`${id}-error`} className="text-sm text-destructive">{error}</p> : null}
		</div>
	);
}
