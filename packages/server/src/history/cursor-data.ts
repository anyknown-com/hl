import type { Env } from "../types"
import type { HistoryQuery } from "./types"

export function cursorData(env: Env, { filter, first }: HistoryQuery, body: string): Uint8Array {
	const { key = null, locale = null, author = null } = filter

	return new TextEncoder().encode(JSON.stringify([env.REPO, env.BRANCH, key, locale, author, first, body]))
}
