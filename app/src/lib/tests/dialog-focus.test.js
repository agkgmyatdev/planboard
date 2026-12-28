import test from "node:test";
import assert from "node:assert/strict";

import { focusFirstAvailable } from "../use-dialog-focus.js";

// Model the button properties used by focus restoration.
function createButton({
	connected = true,
	disabled = false,
	visible = true,
	focusable = true,
} = {}) {
	const ownerDocument = {
		activeElement: null,
	};

	return {
		ownerDocument,

		isConnected: connected,

		matches: () => disabled,

		getClientRects: () => (visible ? [{}] : []),

		focus() {
			if (focusable) {
				ownerDocument.activeElement = this;
			}
		},
	};
}

// Restore focus when the original button is available.
test("restores focus to the original available button", () => {
	const original = createButton();
	const fallback = createButton();

	assert.equal(focusFirstAvailable(original, fallback), true);

	assert.equal(original.ownerDocument.activeElement, original);

	assert.equal(fallback.ownerDocument.activeElement, null);
});

// Fall back when the original button cannot receive focus.
test("uses the fallback when the opener was removed, hidden, or disabled", () => {
	for (const options of [
		{ connected: false },
		{ visible: false },
		{ disabled: true },
		{ focusable: false },
	]) {
		const original = createButton(options);
		const fallback = createButton();

		assert.equal(focusFirstAvailable(original, fallback), true);

		assert.equal(original.ownerDocument.activeElement, null);

		assert.equal(fallback.ownerDocument.activeElement, fallback);
	}
});

// Avoid invalid focus operations when no target is available.
test("does not focus when both targets are unavailable", () => {
	assert.equal(focusFirstAvailable(null, undefined), false);

	assert.equal(
		focusFirstAvailable(createButton({ connected: false })),
		false,
	);
});
