import express from "express";
import {
	createHmac,
	randomBytes,
	timingSafeEqual,
	createHash,
} from "node:crypto";

// Create an isolated diagnostics application.
const app = express();

// Read the configured number of trusted proxy hops.
const trustProxyHops = Number(
    process.env.TRUST_PROXY_HOPS ?? "1",
);

// Reject invalid proxy configurations.
if (
    !Number.isSafeInteger(trustProxyHops) ||
    trustProxyHops < 0 ||
    trustProxyHops > 3
) {
    throw new Error("Invalid TRUST_PROXY_HOPS");
}

// Apply the validated proxy configuration.
app.set("trust proxy", trustProxyHops);

// Disable the Express identification header.
app.disable("x-powered-by");

// Read the diagnostics access token.
const accessToken = process.env.PROXY_DIAGNOSTIC_TOKEN;

// Prevent the server from starting without protection.
if (!accessToken) {
	throw new Error("PROXY_DIAGNOSTIC_TOKEN is required");
}

// Generate an ephemeral key for IP fingerprints.
const fingerprintKey = randomBytes(32);

// Convert an IP address into a temporary fingerprint.
function fingerprint(value) {
	if (!value) {
		return null;
	}

	const normalized = value.trim().replace(/^::ffff:/, "");

	return createHmac("sha256", fingerprintKey)
		.update(normalized)
		.digest("hex")
		.slice(0, 16);
}

// Hash tokens into fixed-length buffers.
function hashToken(value) {
	return createHash("sha256").update(value).digest();
}

// Prepare the expected access token hash.
const expectedTokenHash = hashToken(accessToken);

// Verify the diagnostics access token.
function isAuthorized(value) {
	if (!value) {
		return false;
	}

	const receivedTokenHash = hashToken(value);

	return timingSafeEqual(receivedTokenHash, expectedTokenHash);
}

// Parse the forwarded IP chain.
function parseForwardedFor(value) {
	if (!value) {
		return [];
	}

	return value
		.split(",")
		.map((entry) => entry.trim())
		.filter(Boolean);
}

// Prevent caching of diagnostics responses.
app.use((_req, res, next) => {
	res.setHeader("Cache-Control", "no-store");
	next();
});

// Provide a lightweight health check for Render.
app.get("/health", (_req, res) => {
	res.status(200).json({
		status: "ok",
	});
});

// Inspect proxy information for authorized requests.
app.get("/diagnostics/proxy", (req, res) => {
	const token = req.get("X-Diagnostic-Token");

	if (!isAuthorized(token)) {
		return res.status(401).json({
			message: "Authentication required",
		});
	}

	const forwardedFor = parseForwardedFor(req.get("X-Forwarded-For"));

	const requestId = randomBytes(8).toString("hex");

	console.info(
		JSON.stringify({
			event: "proxy-diagnostics",
			requestId,

			trustProxy: app.get("trust proxy"),

			socketIp: fingerprint(req.socket.remoteAddress),

			expressIp: fingerprint(req.ip),

			expressIps: req.ips.map(fingerprint),

			forwardedFor: forwardedFor.map(fingerprint),

			cloudflareIp: fingerprint(req.get("CF-Connecting-IP")),

			testIpA: fingerprint("192.0.2.10"),

			testIpB: fingerprint("198.51.100.20"),
		}),
	);

	return res.status(200).json({
		status: "logged",
		requestId,
	});
});

// Use the deployment-provided port.
const port = Number(process.env.PORT || 10000);

// Configure the network interface.
const host =
  process.env.DIAGNOSTIC_HOST || "0.0.0.0";

// Start the diagnostics server.
app.listen(port, host, () => {
  console.info(`Proxy diagnostics running on port ${port}`);
});