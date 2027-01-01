import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import {
	CheckCircleIcon,
	EnvelopeSimpleIcon,
	ShieldCheckIcon,
	WarningCircleIcon,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import { useAuthSecurity } from "./use-auth-security";

import ChangePasswordForm from "./ChangePasswordForm";
import SetPasswordForm from "./SetPasswordForm";

// Display and manage the authenticated user's security information.
export default function SecurityCard() {
	// Retrieve Firebase security information.
	const security = useAuthSecurity();

	// Resolve the semantic verification indicator.
	const isVerified = security?.emailVerified === true;

	const VerificationIcon = isVerified ? CheckCircleIcon : WarningCircleIcon;

	return (
		<Card className="min-w-0 gap-4 rounded-lg border border-border bg-card py-4 shadow-none ring-0 sm:py-5">
			{/* Display the compact security heading. */}
			<CardHeader className="min-w-0 gap-1 px-4 sm:px-5">
				<CardTitle
					as="h2"
					className="text-base font-semibold tracking-tight">
					Security
				</CardTitle>

				<CardDescription className="text-sm leading-relaxed">
					Manage your authentication and account security.
				</CardDescription>
			</CardHeader>

			{/* Display account security information. */}
			<CardContent className="min-w-0 gap-4 px-4 sm:px-5">
				{/* Display the security loading state. */}
				{security === undefined && (
					<p
						role="status"
						className="text-sm text-muted-foreground">
						Loading security information...
					</p>
				)}

				{/* Handle unavailable authentication information. */}
				{security === null && (
					<p className="text-sm text-muted-foreground">
						Security information is unavailable.
					</p>
				)}

				{/* Render verified session security details. */}
				{security && (
					<div className="min-w-0 divide-y divide-border">
						{/* Display email verification status. */}
						<div className="flex min-w-0 items-start gap-3 pb-4">
							<div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
								<EnvelopeSimpleIcon
									aria-hidden="true"
									className="size-5 text-muted-foreground"
								/>
							</div>

							<div className="min-w-0 flex-1 space-y-1">
								{/* Display the heading and verification badge. */}
								<div className="flex min-w-0 flex-wrap items-center gap-2">
									<p className="text-sm font-medium">
										Email verification
									</p>

									<Badge
										variant="outline"
										className={cn(
											"h-auto min-h-5 max-w-full rounded-md border-transparent whitespace-normal",

											isVerified
												? "bg-task-done/10 text-task-done"
												: "bg-task-in-progress/10 text-task-in-progress",
										)}>
										<VerificationIcon
											weight="duotone"
											className="shrink-0"
											aria-hidden="true"
										/>

										{isVerified ? "Verified" : "Unverified"}
									</Badge>
								</div>

								{/* Explain the current verification status. */}
								<p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
									{isVerified
										? "Your email address is verified."
										: "Your email address is not verified."}
								</p>
							</div>
						</div>

						{/* Display linked authentication providers. */}
						<div className="flex min-w-0 items-start gap-3 py-4 last:pb-0">
							<div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
								<ShieldCheckIcon
									aria-hidden="true"
									className="size-5 text-muted-foreground"
								/>
							</div>

							<div className="min-w-0 flex-1 space-y-2">
								<p className="text-sm font-medium">
									Sign-in methods
								</p>

								<div className="flex min-w-0 flex-wrap gap-1.5">
									{/* Email and password provider. */}
									{security.hasPassword && (
										<Badge
											variant="outline"
											className="h-auto min-h-5 max-w-full rounded-md bg-muted/40 whitespace-normal">
											Email & Password
										</Badge>
									)}

									{/* Google authentication provider. */}
									{security.hasGoogle && (
										<Badge
											variant="outline"
											className="h-auto min-h-5 max-w-full rounded-md bg-muted/40 whitespace-normal">
											Google
										</Badge>
									)}

									{/* Handle unsupported providers. */}
									{!security.hasPassword &&
										!security.hasGoogle && (
											<Badge
												variant="outline"
												className="h-auto min-h-5 max-w-full rounded-md whitespace-normal">
												Unknown provider
											</Badge>
										)}
								</div>
							</div>
						</div>

						{/* Allow verified Google-only accounts to set a password. */}
						{security.hasGoogle &&
							!security.hasPassword &&
							security.emailVerified && (
								<section className="min-w-0 space-y-4 py-4 last:pb-0">
									<div className="min-w-0 space-y-1">
										<h3 className="text-sm font-semibold">
											Set password
										</h3>

										<p className="text-xs leading-relaxed text-muted-foreground">
											Add a password to sign in with your
											email address.
										</p>
									</div>

									{/* Reset the form when the account changes. */}
									<SetPasswordForm key={security.uid} />
								</section>
							)}

						{/* Explain unavailable password setup. */}
						{security.hasGoogle &&
							!security.hasPassword &&
							!security.emailVerified && (
								<section className="min-w-0 space-y-2 py-4 last:pb-0">
									<h3 className="text-sm font-semibold">
										Set password
									</h3>

									<p className="rounded-lg border border-task-in-progress/20 bg-task-in-progress/5 p-3 text-xs leading-relaxed text-task-in-progress">
										Verify your email address before setting
										a password.
									</p>
								</section>
							)}

						{/* Display password management for password-enabled accounts. */}
						{security.hasPassword && (
							<section className="min-w-0 space-y-4 py-4 last:pb-0">
								<div className="min-w-0 space-y-1">
									<h3 className="text-sm font-semibold">
										Change password
									</h3>

									<p className="text-xs leading-relaxed text-muted-foreground">
										Verify your current password to set a
										new one.
									</p>
								</div>

								{/* Reset the form when the account changes. */}
								<ChangePasswordForm key={security.uid} />
							</section>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
