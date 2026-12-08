import { bodyLimit } from "hono/body-limit"
import { WEBHOOK_MAX_BYTES } from "../constants"

export const webhookBodyLimit = bodyLimit({
	maxSize: WEBHOOK_MAX_BYTES,
	onError: (c) => c.json({ error: "This delivery is too large." }, 413),
})
