import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
	EnvelopeSimpleIcon,
	ShieldCheckIcon,
	ArrowSquareOutIcon,
} from "@phosphor-icons/react";

import { useAuthSecurity } from "./use-auth-security";
import ChangePasswordForm from "./ChangePasswordForm";
import SetPasswordForm from "./SetPasswordForm";

// Display and manage the authenticated user's security information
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

				{/* Render security details for an authenticated user */}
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
						<div className="flex items-start gap-3 py-5 last:pb-0">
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

									{/* Handle unsupported authentication providers */}
									{!security.hasPassword &&
										!security.hasGoogle && (
											<Badge variant="outline">
												Unknown provider
											</Badge>
										)}
								</div>
							</div>
						</div>

						{/* Password setup for verified Google-only accounts */}
						{security.hasGoogle &&
							!security.hasPassword &&
							security.emailVerified && (
								<section className="space-y-5 py-5 last:pb-0">
									<div className="space-y-1">
										<h3 className="text-sm font-semibold">
											Set password
										</h3>

										<p className="text-xs text-muted-foreground">
											Add a password to sign in with your
											email address.
										</p>
									</div>

									{/* Reset the form when the account changes */}
									<SetPasswordForm key={security.uid} />
								</section>
							)}

						{/* Explain why password setup is unavailable */}
						{security.hasGoogle &&
							!security.hasPassword &&
							!security.emailVerified && (
								<section className="space-y-1 py-5 last:pb-0">
									<h3 className="text-sm font-semibold">
										Set password
									</h3>

									<p className="text-xs text-muted-foreground">
										Verify your email address before setting
										a password.
									</p>
								</section>
							)}

						{/* Password management for password-enabled accounts */}
						{security.hasPassword && (
							<section className="space-y-5 py-5 last:pb-0">
								<div className="space-y-1">
									<h3 className="text-sm font-semibold">
										Change password
									</h3>

									<p className="text-xs text-muted-foreground">
										Verify your current password to set a
										new one.
									</p>
								</div>

								{/* Reset the form when the account changes */}
								<ChangePasswordForm key={security.uid} />
							</section>
						)}

						{/* External security management for Google accounts */}
						{security.hasGoogle && (
							<section className="space-y-4 py-5 last:pb-0">
								<div className="space-y-1">
									<h3 className="text-sm font-semibold">
										Google account
									</h3>

									<p className="text-xs leading-relaxed text-muted-foreground">
										Manage your Google password and security
										settings through your Google Account.
									</p>
								</div>

								{/* Open Google Account security settings */}
								<Button
									asChild
									variant="outline"
									className="w-full sm:w-auto">
									<a
										href="https://myaccount.google.com/security"
										target="_blank"
										rel="noopener noreferrer">
										Manage Google Account
										<ArrowSquareOutIcon
											aria-hidden="true"
											className="size-4"
										/>
									</a>
								</Button>
							</section>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
