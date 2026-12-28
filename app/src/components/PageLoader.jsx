// Display an accessible page-level loading state.
export default function PageLoader() {
	return (
		<div className="grid min-h-svh place-items-center text-sm text-muted-foreground">
			<span role="status">Loading...</span>
		</div>
	);
}
