import { Button } from "@/components/ui/button";

export default function GoogleSignInButton({
	onClick,
	isPending = false,
	disabled = false,
}) {
	return (
		<Button
			type="button"
			variant="ghost"
			disabled={disabled || isPending}
			aria-busy={isPending}
			aria-label={isPending ? "Signing in..." : "Sign in with Google"}
			className="h-11 w-full rounded-lg p-0 hover:bg-transparent"
			onClick={onClick}>
			{/* Display the current authentication state */}
			{isPending ? (
				<span>Signing in...</span>
			) : (
				<img
					src="/google-sign-in.png"
					alt=""
					className="h-10 w-auto max-w-full object-contain"
				/>
			)}
		</Button>
	);
}
