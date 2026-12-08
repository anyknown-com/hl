import type { Context } from "hono"
import { z } from "zod"
import { setBodySchema } from "../schemas"
import type { AppEnv } from "../types"
import { writeMessages } from "../write"
import { STEPS_TYPE } from "../constants"
import { stepResponse } from "./step-response"
import { writeResponse } from "./write-response"

export async function postSet(c: Context<AppEnv>): Promise<Response> {
	const body = setBodySchema.safeParse(await c.req.json().catch(() => undefined))

	if (!body.success) return c.json({ error: z.prettifyError(body.error) }, 400)

	const change = { kind: "set", messages: body.data.messages } as const

	const write = (onStep?: Parameters<typeof writeMessages>[3]) =>
		writeMessages(c.env, c.var.session.tokens.accessToken, change, onStep)

	return c.req.header("accept") === STEPS_TYPE ? stepResponse(c, write) : writeResponse(c, await write())
}
