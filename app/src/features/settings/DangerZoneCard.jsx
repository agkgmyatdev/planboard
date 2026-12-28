import { WarningIcon } from "@phosphor-icons/react";

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import DeleteAccountDialog from "./DeleteAccountDialog";

// Display irreversible account actions separately from ordinary settings
export default function DangerZoneCard({ user }) {
	return (
		<Card className="ring-destructive/30">
			<CardHeader>
				<CardTitle
					as="h2"
					className="flex items-center gap-2 text-destructive">
					<WarningIcon
						aria-hidden="true"
						className="size-5"
					/>
					Danger Zone
				</CardTitle>

				<CardDescription>
					Manage permanent and irreversible account actions.
				</CardDescription>
			</CardHeader>

			<CardContent>
				<div className="flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0 space-y-1">
						<h3 className="text-sm font-medium">Delete account</h3>

						<p className="text-sm text-muted-foreground">
							Permanently delete your PlanBoard account, projects
							and tasks. This action cannot be undone.
						</p>
					</div>

					<DeleteAccountDialog user={user} />
				</div>
			</CardContent>
		</Card>
	);
}
