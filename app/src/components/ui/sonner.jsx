import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

import {
	CheckCircleIcon,
	InfoIcon,
	WarningIcon,
	XCircleIcon,
	SpinnerIcon,
} from "@phosphor-icons/react";

const Toaster = ({ ...props }) => {
	// Read the currently active appearance.
	const { resolvedTheme } = useTheme();

	return (
		<Sonner
			theme={resolvedTheme ?? "light"}
			className="toaster group"
			containerAriaLabel="PlanBoard notifications"
			icons={{
				// Keep decorative notification icons hidden from screen readers.
				success: (
					<CheckCircleIcon
						className="size-4"
						aria-hidden="true"
					/>
				),

				info: (
					<InfoIcon
						className="size-4"
						aria-hidden="true"
					/>
				),

				warning: (
					<WarningIcon
						className="size-4"
						aria-hidden="true"
					/>
				),

				error: (
					<XCircleIcon
						className="size-4"
						aria-hidden="true"
					/>
				),

				loading: (
					<SpinnerIcon
						className="size-4 animate-spin motion-reduce:animate-none"
						aria-hidden="true"
					/>
				),
			}}
			style={{
				"--normal-bg": "var(--popover)",
				"--normal-text": "var(--popover-foreground)",
				"--normal-border": "var(--border)",
				"--border-radius": "var(--radius)",
			}}
			toastOptions={{
				classNames: {
					toast: "cn-toast",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
