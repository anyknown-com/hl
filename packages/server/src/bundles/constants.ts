export const BUNDLE_PATH =
	/^\/[\w.-]+\/[\w.-]+\/(?:manifest\.json|versions\.json|v\/[0-9a-f]{16}\/[\w-]+\.json)$/

export const PUBLIC_HEADERS = {
	"access-control-allow-origin": "*",
	"access-control-expose-headers": "ETag",
	"content-security-policy": "sandbox; default-src 'none'",
	vary: "X-Forwarded-Proto",
}

export const PREFLIGHT_HEADERS = {
	...PUBLIC_HEADERS,
	"access-control-allow-methods": "GET, HEAD",
	"access-control-allow-headers": "If-None-Match",
	"access-control-max-age": "86400",
}
