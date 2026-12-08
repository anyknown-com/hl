import type { Env } from "../types"
import { ANONYMOUS_PATHS } from "./constants"

export async function anonymousLimit(request: Request, env: Env): Promise<Response | undefined> {
	if (!ANONYMOUS_PATHS.includes(new URL(request.url).pathname)) return undefined

	const key = request.headers.get("cf-connecting-ip") ?? "unknown"
	const { success } = await env.ANONYMOUS_LIMIT.limit({ key })

	if (success) return undefined

	return new Response("Too many requests. Try again in a minute.", {
		status: 429,
		headers: { "retry-after": "60" },
	})
}
