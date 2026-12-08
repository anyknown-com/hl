import type { Context } from "hono"
import type { AppEnv } from "../types"
import type { Written } from "../write"
import { writeAnswer } from "./write-answer"

export function writeResponse(c: Context<AppEnv>, result: Written): Response {
	const { status, body } = writeAnswer(result)

	return c.json(body, status)
}
