import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/features/auth/use-session";

const stats = ["Open tasks", "In progress", "Done"];

export default function DashboardPage() {
    const { user } = useSession();

    return (
        <div className="grid gap-6">
            <h1 className="text-2xl font-semibold">Hello, {user.name}</h1>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((label) => (
                    <Card key={label}>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {label}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-3xl font-semibold">
                            0
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
