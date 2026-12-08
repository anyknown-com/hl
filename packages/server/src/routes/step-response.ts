import type { Context } from "hono"
import { STEPS_TYPE } from "../constants"
import type { AppEnv } from "../types"
import type { SaveStep, Written } from "../write"
import { writeAnswer } from "./write-answer"

export function stepResponse(
	c: Context<AppEnv>,
	write: (onStep: (step: SaveStep) => void) => Promise<Written>,
) {
	const { readable, writable } = new TransformStream<string, string>()
	const writer = writable.getWriter()
	const send = (line: object) => void writer.write(`${JSON.stringify(line)}\n`).catch(() => undefined)

	const done = write(send)
		.then(writeAnswer)
		.catch(() => ({ status: 500, body: { error: "The save failed on the server." } }))
		.then((answer) => {
			send({ step: "done", ...answer })
			void writer.close().catch(() => undefined)
		})

	c.executionCtx.waitUntil(done)

	return new Response(readable.pipeThrough(new TextEncoderStream()), {
		headers: { "content-type": `${STEPS_TYPE}; charset=utf-8` },
	})
}
