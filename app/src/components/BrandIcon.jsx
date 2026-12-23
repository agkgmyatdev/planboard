// Reusable PlanBoard brand icon
export default function BrandIcon({ className = "size-10", alt = "" }) {
	return (
		<img
			src="/brand/app-icon.png"
			alt={alt}
			className={`${className} shrink-0 rounded-xl object-contain`}
		/>
	);
}
