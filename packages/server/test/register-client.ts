import { clientMetadata } from "./oauth-client"
import { call } from "./worker"

export async function registerClient(): Promise<string> {
	const headers = { "content-type": "application/json" }

	const response = await call("/oauth/register", {
		method: "POST",
		headers,
		body: JSON.stringify(clientMetadata),
	})

	const { client_id } = await response.json<{ client_id: string }>()

	return client_id
}
