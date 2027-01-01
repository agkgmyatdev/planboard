// Identify common Facebook, Messenger and Instagram embedded browsers.
const IN_APP_BROWSER_PATTERN =
	/\b(?:FBAN|FBAV|FB_IAB|FB4A|FBSS|Instagram|Messenger)\b/i;

// Detect supported social media in-app browsers.
export function isInAppBrowser(
	userAgent = globalThis.navigator?.userAgent ?? "",
) {
	if (typeof userAgent !== "string") {
		return false;
	}

	return IN_APP_BROWSER_PATTERN.test(userAgent);
}
