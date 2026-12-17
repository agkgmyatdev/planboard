import { setAccessToken } from "@/lib/api/token-store";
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