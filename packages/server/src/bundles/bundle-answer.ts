import type { Env } from "../types"
import { BUNDLE_PATH, PREFLIGHT_HEADERS, PUBLIC_HEADERS } from "./constants"

export async function bundleAnswer(request: Request, env: Env): Promise<Response | undefined> {
	const { pathname } = new URL(request.url)

	if (env.BUNDLES !== "worker" || !BUNDLE_PATH.test(pathname)) return undefined
	if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: PREFLIGHT_HEADERS })
	if (request.method !== "GET" && request.method !== "HEAD") return undefined

	const object = await env.PUBLIC_BUCKET.get(pathname.slice(1), { onlyIf: request.headers })
	const headers = new Headers(PUBLIC_HEADERS)

	if (object === null) {
		headers.set("cache-control", "no-store")

		return new Response("Not found", { status: 404, headers })
	}

	object.writeHttpMetadata(headers)
	headers.set("etag", object.httpEtag)

	return "body" in object
		? new Response(object.body, { headers })
		: new Response(null, { status: 304, headers })
}
