import { configSchema, joinPath } from "@anyknown/hl/core"
import type { Env } from "../types"
import { repoPath } from "../write/repo-path"
import type { Paths } from "./types"

export function catalogPaths(env: Env, configText: string): Paths {
	const config = configSchema.parse(JSON.parse(configText))
	const target = config.targets[env.PUBLISH_TARGET]

	return {
		catalog: repoPath(env, config.catalog),
		build: target === undefined ? undefined : repoPath(env, joinPath(target.out, "build.json")),
	}
}
