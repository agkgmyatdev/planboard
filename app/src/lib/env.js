// Read the API address that Vite injected from app/.env
const apiUrl = import.meta.env.VITE_API_URL;

if(typeof apiUrl !== "string" || apiUrl === "") {
    throw new Error("VITE_API_URL is missing in app/.env");
}

export const env = {
	// Remove a trailing slash so paths like "/api/tasks" join cleanly
	apiUrl: apiUrl.replace(/\/$/, ""),
};