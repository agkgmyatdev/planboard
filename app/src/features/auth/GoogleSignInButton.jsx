import { Button } from "@/components/ui/button";
import { isInAppBrowser } from "@/lib/in-app-browser";

import InAppBrowserNotice from "./InAppBrowserNotice";

// Reusable Google authentication button.
export default function GoogleSignInButton({
	onClick,
	isPending = false,
	disabled = false,
}) {
	// Guide embedded browser users to an external browser.
	if (isInAppBrowser()) {
		return <InAppBrowserNotice />;
	}

	return (
		<Button
			type="button"
			variant="outline"
			disabled={disabled || isPending}
			aria-busy={isPending}
			className="
                h-11 w-full gap-2.5 rounded-lg px-3
                font-medium shadow-none
                border-[#747775] bg-white text-[#1f1f1f]
                hover:bg-[#f8f9fa] hover:text-[#1f1f1f]
                dark:border-[#8e918f]
                dark:bg-[#131314] dark:text-[#e3e3e3]
                dark:hover:bg-[#202124]
                dark:hover:text-[#e3e3e3]
            "
			onClick={onClick}>
			{/* Display the existing Google brand icon. */}
			<img
				src="/google-logo.png"
				alt=""
				width={20}
				height={20}
				className="size-5 shrink-0 object-contain"
			/>

			{/* Display the current authentication state. */}
			<span>{isPending ? "Signing in..." : "Sign in with Google"}</span>
		</Button>
	);
}
