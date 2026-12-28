import { auth } from "@/lib/firebase";

import { useSession } from "./use-session";
import { mutationSession } from "./session-scope";
import { getRouteAccess } from "./route-policy";

// Share the same access policy across protected and guest routes.
export function useRouteAccess() {
	const session = useSession();

	return {
		session,
		access: getRouteAccess(session, auth.currentUser, mutationSession),
	};
}
