import { BASE_POLICY, STRICT_TRANSPORT } from "./constants"

export function harden(response: Response): Response {
	const hardened = new Response(response.body, response)
	const { headers } = hardened

	if (!headers.has("content-security-policy")) headers.set("content-security-policy", BASE_POLICY)

	headers.set("strict-transport-security", STRICT_TRANSPORT)
	headers.set("x-content-type-options", "nosniff")
	headers.set("referrer-policy", "no-referrer")
	headers.set("cache-control", "no-store")

	return hardened
}
