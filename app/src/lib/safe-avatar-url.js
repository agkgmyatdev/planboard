// Allow only the expected Google profile image hosts.
const avatarHosts = new Set([
	"lh3.googleusercontent.com",
	"lh4.googleusercontent.com",
	"lh5.googleusercontent.com",
	"lh6.googleusercontent.com",
]);

export function getSafeAvatarUrl(value) {
	if (typeof value !== "string" || !value.trim()) {
		return undefined;
	}

	try {
		const url = new URL(value);

		if (
			url.protocol !== "https:" ||
			!avatarHosts.has(url.hostname) ||
			url.username ||
			url.password ||
			url.port
		) {
			return undefined;
		}

		return url.href;
	} catch {
		return undefined;
	}
}
