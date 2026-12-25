import { Button } from "@/components/ui/button";

// Reusable Google authentication button for login and registration
export default function GoogleSignInButton({
	onClick,
	isPending = false,
	disabled = false,
}) {
	return (
		<Button
			type="button"
			variant="outline"
			disabled={disabled || isPending}
			aria-busy={isPending}
			className="h-11 w-full gap-2.5 rounded-lg border-[#747775] bg-white px-3 text-[#1f1f1f] hover:bg-[#f8f9fa] hover:text-[#1f1f1f] dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#202124] dark:hover:text-[#e3e3e3]"
			onClick={onClick}>
			{/* Display the official Google logo independently of the button text */}
			<img
				src="/google-logo.png"
				alt=""
				width={20}
				height={20}
				className="size-5 shrink-0 object-contain"
			/>

			{/* Preserve a stable button layout during authentication */}
			<span>{isPending ? "Signing in..." : "Sign in with Google"}</span>
		</Button>
	);
}
