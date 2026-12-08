import { loadConfig } from "../project/load-config"
import type { CliOptions, Store, Target } from "../types"
import { createStore } from "./create-store"

export function targetStore(options: CliOptions): { target: Target; store: Store } {
	const config = loadConfig(options.config)
	const target = config.targets[options.target ?? ""]

	if (target === undefined) throw new Error(`--target must name a target in ${options.config}`)
	if (target.bucket === undefined) throw new Error(`target "${options.target}" has no bucket`)

	return { target, store: createStore(target.bucket, `${config.project}/${options.target}/`) }
}
