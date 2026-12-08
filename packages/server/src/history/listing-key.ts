import type { Env } from "../types"
import { HISTORY_VERSION } from "./constants"
import type { Page } from "./types"

export async function listingKey(env: Env, { start, after, first, path, author }: Page): Promise<string> {
	const query = new TextEncoder().encode(JSON.stringify([path, author ?? null, after ?? null, first]))
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", query))
	const name = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("")

	return `history/v${HISTORY_VERSION}/${env.REPO}/pages/${start}/${name}.json`
}
