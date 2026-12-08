import { createPrivateKey } from "node:crypto"
import { GITHUB_API } from "../../src/constants.ts"
import { GITHUB_HEADERS } from "./constants.ts"
import { conversionSchema } from "./schemas.ts"
import type { App, Deps } from "./types.ts"

export async function convertCode(deps: Pick<Deps, "fetch">, code: string): Promise<App> {
	const url = `${GITHUB_API}/app-manifests/${encodeURIComponent(code)}/conversions`
	const response = await deps.fetch(url, { method: "POST", headers: GITHUB_HEADERS })

	if (!response.ok) throw new Error(`GitHub did not convert the code: HTTP ${response.status}.`)

	const app = conversionSchema.parse(await response.json())
	const privateKey = String(createPrivateKey(app.pem).export({ type: "pkcs8", format: "pem" }))

	return {
		id: app.id,
		slug: app.slug,
		clientId: app.client_id,
		clientSecret: app.client_secret,
		webhookSecret: app.webhook_secret,
		privateKey,
	}
}
