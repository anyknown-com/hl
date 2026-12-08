import { GITHUB_API } from "../../../src/constants.ts"
import { CLOUDFLARE_API } from "../constants.ts"
import { CLIENT_SECRET, CLOUDFLARE_TOKEN, CODE, WEBHOOK_SECRET } from "./constants.ts"
import type { World } from "./types.ts"

export async function fakeFetch(world: World, url: string, init: RequestInit = {}): Promise<Response> {
	const headers = new Headers(init.headers)
	const app = { id: 42, slug: "hl-acme", owner: { login: "acme" }, client_id: "Iv1.client", pem: world.pem }

	if (url === `${GITHUB_API}/users/acme`) return Response.json({ login: "acme", type: "Organization" })

	if (url === `${GITHUB_API}/app-manifests/${CODE}/conversions` && init.method === "POST") {
		if (world.conversionDown) throw new TypeError("fetch failed")

		world.conversions += 1

		return Response.json(
			{ ...app, client_secret: CLIENT_SECRET, webhook_secret: WEBHOOK_SECRET },
			{ status: 201 },
		)
	}

	if (url === `${GITHUB_API}/repos/acme/catalog/installation` && headers.has("authorization"))
		return new Response(null, { status: world.installed ? 200 : 404 })

	if (url === `${CLOUDFLARE_API}/accounts/account-1/workers/subdomain`)
		return headers.get("authorization") === `Bearer ${CLOUDFLARE_TOKEN}`
			? Response.json({ success: true, result: { subdomain: "acme-dev" } })
			: new Response(null, { status: 403 })

	throw new Error(`Unexpected fetch: ${url}`)
}
