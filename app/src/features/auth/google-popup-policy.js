import { isInAppBrowser } from "../../lib/in-app-browser.js";
import { createApiError } from "../../lib/api/api-error.js";

// Provide a consistent browser compatibility message.
export const GOOGLE_BROWSER_MESSAGE =
	"Open PlanBoard in Safari or Chrome to continue with Google.";

// Prevent Google popup operations in detected embedded browsers.
export function assertGooglePopupAvailable(userAgent) {
	if (isInAppBrowser(userAgent)) {
		throw createApiError(400, GOOGLE_BROWSER_MESSAGE);
	}
}
