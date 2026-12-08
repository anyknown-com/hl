import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test"
import { env } from "cloudflare:workers"
import worker from "../src"

export const ORIGIN = "https://hl.anyknown.com"

export async function call(path: string, init: RequestInit = {}): Promise<Response> {
	const ctx = createExecutionContext()
	const response = await worker.fetch(new Request(`${ORIGIN}${path}`, init), env, ctx)

	await waitOnExecutionContext(ctx)

	return response
}
