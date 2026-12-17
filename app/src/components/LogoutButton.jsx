import { logout } from "@/features/auth/auth-actions";
import { SignOutIcon } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "./ui/button";

export default function LogoutButton() {
    const mutation = useMutation({ mutationFn: logout})

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}>
                <SignOutIcon aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Logout</span>
            </Button>
    );
}