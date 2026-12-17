import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";

export default function AuthCard({ title, description, children, footer}) {
    return (
		<main className="grid min-h-svh place-items-center p-4">
			<Card className="w-full max-w-sm">
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>
				<CardContent>{children}</CardContent>
				<CardFooter className="justify-center text-sm text-muted-foreground">
					{footer}
				</CardFooter>
			</Card>
		</main>
	);
}