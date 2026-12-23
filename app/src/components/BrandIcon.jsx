import { cn } from "@/lib/utils";

// Reusable theme-aware PlanBoard brand icon
export default function BrandIcon({ className = "size-10", alt = "" }) {
	// Shared styling for both theme variants
	const iconClassName = cn("shrink-0 rounded-xl object-contain", className);

	return (
		<>
			{/* Brand icon for light mode */}
			<img
				src="/brand/app-icon.png"
				alt={alt}
				className={cn(iconClassName, "block dark:hidden")}
			/>

			{/* Brand icon for dark mode */}
			<img
				src="/brand/logo-light.png"
				alt={alt}
				className={cn(iconClassName, "hidden dark:block")}
			/>
		</>
	);
}
