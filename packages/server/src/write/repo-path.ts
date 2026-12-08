import { joinPath } from "@anyknown/hl/core"
import type { Env } from "../types"

export function repoPath(env: Env, path: string): string {
	return joinPath(env.CONFIG_PATH, "..", path)
}
