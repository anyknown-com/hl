import { bodyLimit } from "hono/body-limit"
import { WRITE_MAX_BYTES } from "../constants"

export const writeBodyLimit = bodyLimit({
	maxSize: WRITE_MAX_BYTES,
	onError: (c) => c.json({ error: `A write can be at most ${WRITE_MAX_BYTES / 1024} KB.` }, 413),
})
