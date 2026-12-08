import { BASE_POLICY, STRICT_TRANSPORT } from "./constants"

export function secure(response: Response): Response {
	const secured = new Response(response.body, response)
	const { headers } = secured

	if (!headers.has("content-security-policy")) headers.set("content-security-policy", BASE_POLICY)

	headers.set("strict-transport-security", STRICT_TRANSPORT)
	headers.set("x-content-type-options", "nosniff")
	headers.set("referrer-policy", "no-referrer")

	return secured
}
