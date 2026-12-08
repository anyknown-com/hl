import type { Env } from "../types"
import { cursorData } from "./cursor-data"
import { cursorKey } from "./cursor-key"
import type { Cursor, HistoryQuery } from "./types"

export async function signCursor(
	env: Env,
	query: HistoryQuery,
	{ start, offset, after }: Cursor,
): Promise<string> {
	const body = btoa(JSON.stringify([start, offset, after]))
	const mac = await crypto.subtle.sign("HMAC", await cursorKey(env.TOKEN_KEY), cursorData(env, query, body))

	return `${body}.${btoa(String.fromCharCode(...new Uint8Array(mac)))}`
}
