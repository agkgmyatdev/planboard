import { WarningIcon } from "@phosphor-icons/react";

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import DeleteAccountDialog from "./DeleteAccountDialog";

// Display irreversible account actions separately from ordinary settings.
export default function DangerZoneCard({ user }) {
	return (
		<Card className="@container/danger-zone min-w-0 gap-4 rounded-lg border border-destructive/25 bg-card py-4 shadow-none ring-0 sm:py-5">
			{/* Display the compact danger zone heading. */}
			<CardHeader className="min-w-0 px-4 sm:px-5">
				<div className="flex min-w-0 items-start gap-3">
					{/* Display a semantic warning icon. */}
					<div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
						<WarningIcon
							weight="duotone"
							aria-hidden="true"
							className="size-5"
						/>
					</div>

					{/* Display the warning heading and description. */}
					<div className="min-w-0 flex-1 space-y-1">
						<CardTitle
							as="h2"
							className="text-base font-semibold tracking-tight text-destructive">
							Danger Zone
						</CardTitle>

						<CardDescription className="wrap-break-word text-sm leading-relaxed">
							Manage permanent and irreversible account actions.
						</CardDescription>
					</div>
				</div>
			</CardHeader>

			{/* Display irreversible account actions. */}
			<CardContent className="min-w-0 px-4 sm:px-5">
				<div className="grid min-w-0 grid-cols-1 gap-3 border-t border-border pt-4 @lg/danger-zone:grid-cols-[minmax(0,1fr)_auto] @lg/danger-zone:items-center">
					{/* Explain permanent account deletion. */}
					<div className="min-w-0 space-y-1">
						<h3 className="text-sm font-medium">Delete account</h3>

						<p className="wrap-break-word text-sm leading-relaxed text-muted-foreground">
							Permanently delete your PlanBoard account, projects
							and tasks. This action cannot be undone.
						</p>
					</div>

					{/* Open the secure account deletion confirmation. */}
					<DeleteAccountDialog user={user} />
				</div>
			</CardContent>
		</Card>
	);
}
