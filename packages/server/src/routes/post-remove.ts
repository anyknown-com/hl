import type { Context } from "hono"
import { z } from "zod"
import { removeBodySchema } from "../schemas"
import type { AppEnv } from "../types"
import { writeMessages } from "../write"
import { writeResponse } from "./write-response"

export async function postRemove(c: Context<AppEnv>): Promise<Response> {
	const body = removeBodySchema.safeParse(await c.req.json().catch(() => undefined))

	if (!body.success) return c.json({ error: z.prettifyError(body.error) }, 400)

	const change = { kind: "remove", keys: body.data.keys } as const

	return writeResponse(c, await writeMessages(c.env, c.var.session.tokens.accessToken, change))
}
