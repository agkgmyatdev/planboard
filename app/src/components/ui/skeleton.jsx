import { cn } from "cn";

function Skeleton({ className, ...props }) {
	return (
		<div
			{...props}
			data-slot="skeleton"
			aria-hidden="true"
			className={cn(
				"animate-pulse rounded-md bg-muted motion-reduce:animate-none",
				className,
			)}
		/>
	);
}

export { Skeleton };
