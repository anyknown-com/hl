import type { Env } from "../types"
import { cursorData } from "./cursor-data"
import { cursorKey } from "./cursor-key"
import { cursorBodySchema, signedCursorSchema } from "./schemas"
import type { Cursor, HistoryQuery } from "./types"

export async function readCursor(env: Env, query: HistoryQuery, cursor: string): Promise<Cursor | undefined> {
	const parts = signedCursorSchema.safeParse(cursor.split("."))

	if (!parts.success) return undefined

	const [body, mac] = parts.data
	const signature = Uint8Array.from(atob(mac), (char) => char.charCodeAt(0))
	const key = await cursorKey(env.TOKEN_KEY)

	if (!(await crypto.subtle.verify("HMAC", key, signature, cursorData(env, query, body)))) return undefined

	const [start, offset, after] = cursorBodySchema.parse(JSON.parse(atob(body)))

	return { start, offset, after }
}
