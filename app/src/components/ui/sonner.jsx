import { useTheme } from "next-themes";

import { Toaster as Sonner } from "sonner";

import {
	CheckCircleIcon,
	InfoIcon,
	WarningIcon,
	XCircleIcon,
	SpinnerIcon,
} from "@phosphor-icons/react";

// Display consistent theme-aware application notifications.
const Toaster = ({ ...props }) => {
	// Resolve the currently active application theme.
	const { resolvedTheme } = useTheme();

	return (
		<Sonner
			theme={resolvedTheme ?? "light"}
			className="toaster group"
			containerAriaLabel="PlanBoard notifications"
			// Preserve comfortable spacing on all screen sizes.
			offset={20}
			mobileOffset={12}
			gap={8}
			visibleToasts={3}
			icons={{
				// Display semantic success feedback.
				success: (
					<CheckCircleIcon
						weight="duotone"
						className="size-5 text-task-done"
						aria-hidden="true"
					/>
				),

				// Display neutral information feedback.
				info: (
					<InfoIcon
						weight="duotone"
						className="size-5 text-muted-foreground"
						aria-hidden="true"
					/>
				),

				// Display accessible warning feedback.
				warning: (
					<WarningIcon
						weight="duotone"
						className="size-5 text-task-in-progress"
						aria-hidden="true"
					/>
				),

				// Display semantic error feedback.
				error: (
					<XCircleIcon
						weight="duotone"
						className="size-5 text-destructive"
						aria-hidden="true"
					/>
				),

				// Respect reduced-motion preferences.
				loading: (
					<SpinnerIcon
						className="size-5 text-muted-foreground motion-safe:animate-spin"
						aria-hidden="true"
					/>
				),
			}}
			style={{
				// Shared notification surfaces.
				"--normal-bg": "var(--popover)",
				"--normal-text": "var(--popover-foreground)",
				"--normal-border": "var(--border)",

				// Keep successful notifications visually neutral.
				"--success-bg": "var(--popover)",
				"--success-text": "var(--popover-foreground)",
				"--success-border": "var(--border)",

				// Keep information notifications visually neutral.
				"--info-bg": "var(--popover)",
				"--info-text": "var(--popover-foreground)",
				"--info-border": "var(--border)",

				// Keep warning notifications visually neutral.
				"--warning-bg": "var(--popover)",
				"--warning-text": "var(--popover-foreground)",
				"--warning-border": "var(--border)",

				// Keep error notifications visually neutral.
				"--error-bg": "var(--popover)",
				"--error-text": "var(--popover-foreground)",
				"--error-border": "var(--border)",

				// Match the application corner radius.
				"--border-radius": "var(--radius)",

				// Preserve theme-aware close button hover colors.
				"--normal-bg-hover": "var(--muted)",
				"--normal-border-hover": "var(--input)",
			}}
			toastOptions={{
				// Provide an accessible dismiss action.
				closeButtonAriaLabel: "Dismiss notification",

				// Display compact notification cards.
				style: {
					padding: "14px",
				},

				classNames: {
					toast: "cn-toast",

					content: "min-w-0",

					description: "wrap-anywhere",

					title: "wrap-anywhere",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
