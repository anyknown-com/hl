import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test"
import { env } from "cloudflare:workers"
import worker from "../src"

export const ORIGIN = "https://hl.anyknown.com"

export async function call(
	path: string,
	init: RequestInit = {},
	bindings: Cloudflare.Env = env,
): Promise<Response> {
	const ctx = createExecutionContext()
	const request = new Request(`${ORIGIN}${path}`, init)

	if (!request.headers.has("cf-connecting-ip")) request.headers.set("cf-connecting-ip", crypto.randomUUID())

	const response = await worker.fetch(request, bindings, ctx)

	await waitOnExecutionContext(ctx)

	return response
}
