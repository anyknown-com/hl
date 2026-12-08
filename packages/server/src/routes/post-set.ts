import type { Context } from "hono"
import { z } from "zod"
import { setBodySchema } from "../schemas"
import type { AppEnv } from "../types"
import { writeMessages } from "../write"
import { writeResponse } from "./write-response"

export async function postSet(c: Context<AppEnv>): Promise<Response> {
	const body = setBodySchema.safeParse(await c.req.json().catch(() => undefined))

	if (!body.success) return c.json({ error: z.prettifyError(body.error) }, 400)

	const change = { kind: "set", messages: body.data.messages } as const

	return writeResponse(c, await writeMessages(c.env, c.var.session.tokens.accessToken, change))
}
