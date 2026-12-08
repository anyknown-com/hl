import type { Env } from "../types"
import { HISTORY_VERSION } from "./constants"

export function recordKey(env: Env, catalog: string, sha: string): string {
	return `history/v${HISTORY_VERSION}/${env.REPO}/${catalog}/commits/${sha}.json`
}
