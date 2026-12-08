import { join } from "node:path"
import { loadConfig } from "../project/load-config"
import type { Store } from "../../core/types"
import type { CliOptions } from "../types"
import { createStore } from "./create-store"

export function targetStore(options: CliOptions): { out: string; store: Store } {
	const { root, config } = loadConfig(options.config)
	const target = config.targets[options.target ?? ""]

	if (target === undefined) throw new Error(`--target must name a target in ${options.config}`)
	if (target.bucket === undefined) throw new Error(`target "${options.target}" has no bucket`)

	return {
		out: join(root, target.out),
		store: createStore(target.bucket, `${config.project}/${options.target}/`),
	}
}
