import { useCallback, useRef } from "react";

// Restore focus to the first available, visible, enabled button.
export function focusFirstAvailable(...elements) {
	for (const element of elements) {
		if (
			!element?.isConnected ||
			element.matches(':disabled, [aria-disabled="true"]') ||
			element.getClientRects().length === 0
		) {
			continue;
		}

		element.focus();

		if (element.ownerDocument.activeElement === element) {
			return true;
		}
	}

	return false;
}

// Preserve the opener for a controlled dialog without a DialogTrigger.
export function useDialogFocus() {
	const openerRef = useRef(null);
	const fallbackRef = useRef(null);

	const rememberOpener = useCallback((element) => {
		openerRef.current = element;
	}, []);

	const restoreFocus = useCallback((event) => {
		// Override Radix's default restoration to its own trigger.
		event.preventDefault();

		const opener = openerRef.current;

		// Avoid reusing a previous dialog's target.
		openerRef.current = null;

		focusFirstAvailable(opener, fallbackRef.current);
	}, []);

	return {
		fallbackRef,
		rememberOpener,
		restoreFocus,
	};
}
