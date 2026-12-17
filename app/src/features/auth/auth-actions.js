import { clearAccessToken, setAccessToken } from "@/lib/api/token-store";
import { queryClient } from "@/lib/query-client";
import { SESSION_KEY } from "./session";
import { apiRequest } from "@/lib/api/client";

// Keeps the access token in memory and tells the app who is logged in
function startSession(data) {
    setAccessToken(data.accessToken)
    queryClient.setQueryData(SESSION_KEY, data.user)
}

export async function login(values) {
    const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: values,
        skipRefresh: true,
    })

    startSession(data);
}

export async function register(values) {
    const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: values,
        skipRefresh: true,
    })
    
    startSession(data);
}

// Forgets the user on this device
function endSession() {
	clearAccessToken();

	// Nobody is logged in now; the route guards will redirect to /login
	queryClient.setQueryData(SESSION_KEY, null);

	// Drop every other cached query (projects, tasks) so the next user starts clean
    queryClient.removeQueries({
        predicate: query => query.queryKey[0] !== SESSION_KEY[0]
    })
}

export async function logout() {
    try {
        await apiRequest("/api/auth/logout", {
            method: "POST",
            skipRefresh: true,
        });
    } finally {
        // Even if the request fails, this device should look logged out
        endSession();
    }
}