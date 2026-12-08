import type { Context } from "hono"
import { beginMcpLogin } from "../login"
import { consentFormSchema } from "../schemas"
import type { AppEnv } from "../types"

export async function answerConsent(c: Context<AppEnv>): Promise<Response> {
	const oauth = c.env.OAUTH_PROVIDER
	const form = consentFormSchema.safeParse(await c.req.parseBody())

	if (!form.success) return c.text("This page is not complete. Connect again from your app.", 400)

	const { handle, decision } = form.data

	if (decision === "deny") {
		const { headers } = await oauth.denyConsent(c.req.raw, handle)

		return new Response(null, { status: 302, headers })
	}

	const scope = decision === "read" ? ["read"] : undefined

	return beginMcpLogin(c.env, await oauth.approveConsent(c.req.raw, handle, { scope }))
}
