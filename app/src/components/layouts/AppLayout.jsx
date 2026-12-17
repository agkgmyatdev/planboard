import { useSession } from "@/features/auth/use-session";
import SidebarNav from "./SidebarNav";
import MobileNav from "./MobileNav";
import LogoutButton from "../LogoutButton";
import { Outlet } from "react-router";

export default function AppLayout() {
    const { user } = useSession();

    return (
        <div className="min-h-svh md:grid md:grid-cols-[4rem_1fr] lg:grid-cols-[16rem_1fr]">
            <aside className="hidden border-r md:sticky md:top-0 md:flex md:h-svh md:flex-col">
                <div className="flex h-14 items-center justify-center border-b px-4 font-semibold lg:justify-start">
                    <span className="lg:hidden">PB</span>
                    <span className="hidden lg:inline">PlanBoard</span>
                </div>
                <SidebarNav compact />
            </aside>

            <div className="flex min-w-0 flex-col">
                <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background px-4">
                    <MobileNav />
                    <span className="font-semibold md:hidden">PlanBoard</span>

                    <div className="ml-auto flex items-center gap-2">
                        <span className="hidden text-sm text-muted-foreground sm:inline">
                            {user.name}
                        </span>
                        <LogoutButton />
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-6 lg:p-8">
                    <div className="mx-auto w-full max-w-6xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
