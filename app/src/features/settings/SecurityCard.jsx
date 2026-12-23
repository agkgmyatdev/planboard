import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import { EnvelopeSimpleIcon, ShieldCheckIcon } from "@phosphor-icons/react";

import { useAuthSecurity } from "./use-auth-security";

// Display the authenticated user's security information
export default function SecurityCard() {
	// Retrieve Firebase security information
	const security = useAuthSecurity();

	return (
		<Card>
			{/* Security section heading */}
			<CardHeader>
				<CardTitle>Security</CardTitle>

				<CardDescription>
					Manage your authentication and account security.
				</CardDescription>
			</CardHeader>

			{/* Account security information */}
			<CardContent className="gap-5">
				{/* Display security information loading state */}
				{security === undefined && (
					<p
						role="status"
						className="text-sm text-muted-foreground">
						Loading security information...
					</p>
				)}

				{/* Handle an unavailable authentication session */}
				{security === null && (
					<p className="text-sm text-muted-foreground">
						Security information is unavailable.
					</p>
				)}

				{/* Render security details only for an authenticated user */}
				{security && (
					<div className="divide-y divide-border">
						{/* Email verification status */}
						<div className="flex flex-wrap items-center gap-3 pb-5">
							<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
								<EnvelopeSimpleIcon
									aria-hidden="true"
									className="size-5"
								/>
							</div>

							<div className="min-w-0 flex-1 space-y-1">
								<p className="text-sm font-medium">
									Email verification
								</p>

								<p className="text-xs text-muted-foreground">
									{security.emailVerified
										? "Your email address is verified."
										: "Your email address is not verified."}
								</p>
							</div>

							<Badge
								variant={
									security.emailVerified
										? "secondary"
										: "outline"
								}>
								{security.emailVerified
									? "Verified"
									: "Unverified"}
							</Badge>
						</div>

						{/* Linked authentication providers */}
						<div className="flex items-start gap-3 pt-5">
							<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
								<ShieldCheckIcon
									aria-hidden="true"
									className="size-5"
								/>
							</div>

							<div className="min-w-0 flex-1 space-y-2">
								<p className="text-sm font-medium">
									Sign-in methods
								</p>

								<div className="flex flex-wrap gap-2">
									{/* Email and password provider */}
									{security.hasPassword && (
										<Badge variant="outline">
											Email & Password
										</Badge>
									)}

									{/* Google authentication provider */}
									{security.hasGoogle && (
										<Badge variant="outline">Google</Badge>
									)}

									{/* Handle unsupported or unavailable providers */}
									{!security.hasPassword &&
										!security.hasGoogle && (
											<Badge variant="outline">
												Unknown provider
											</Badge>
										)}
								</div>
							</div>
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
