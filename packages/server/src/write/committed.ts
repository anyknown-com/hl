import type { Env } from "../types"
import type { Committed, Translated } from "./types"

export function committed(env: Env, commit: string, translated: Translated): Committed {
	return { status: "committed", commit, url: `https://github.com/${env.REPO}/commit/${commit}`, translated }
}
