import { clientMetadata } from "./oauth-client"
import { call } from "./worker"

export async function registerClient(overrides: Record<string, string> = {}): Promise<string> {
	const headers = { "content-type": "application/json" }

	const response = await call("/oauth/register", {
		method: "POST",
		headers,
		body: JSON.stringify({ ...clientMetadata, ...overrides }),
	})

	const { client_id } = await response.json<{ client_id: string }>()

	return client_id
}
