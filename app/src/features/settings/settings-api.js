import { apiRequest } from "@/lib/api/client";

// Update the authenticated user's profile
export async function updateProfile(values) {
	// Send only the supported profile fields
	const data = await apiRequest("/api/auth/me", {
		method: "PATCH",
		body: {
			name: values.name,
		},
	});
    
	// Return the updated public user profile
	return data.user;
}
