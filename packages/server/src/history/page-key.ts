import { HISTORY_VERSION } from "./constants"
import { historyPath } from "./history-path"
import type { Run } from "./run"
import type { PageInput } from "./types"

export async function pageKey({ env }: Run, { start, after, first, filter }: PageInput): Promise<string> {
	const query = JSON.stringify([after, first, historyPath("", filter), filter.author ?? null])
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(query)))
	const name = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("")

	return `history/v${HISTORY_VERSION}/${env.REPO}/pages/${start}/${name}.json`
}
