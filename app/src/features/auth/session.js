import { apiRequest } from "@/lib/api/client";
import { isApiError } from "@/lib/api/api-error";

// The query key for "who is logged in"; also used to update it after login
export const SESSION_KEY = ["session"];

export async function fetchSession() {
    try {
        const data = await apiRequest("/api/auth/me")

        return data?.user ?? null;
    } catch(error) {
		// 401 after a failed refresh just means "not logged in", not a real error
		if (isApiError(error) && error.status === 401) return null;
		throw error;
	}
}