import { dirname, relative, resolve, sep } from "node:path"
import { configSchema } from "../../core/schemas"
import type { Config } from "../../core/types"
import { readJson } from "./read-json"

export function loadConfig(file: string): { root: string; config: Config } {
	const root = dirname(file)
	const config = readJson(file, configSchema)
	const at = (path: string) => relative(root, resolve(root, path)).replaceAll(sep, "/")

	const targets = Object.entries(config.targets).map(([name, target]) => {
		const ts = target.ts === undefined ? undefined : at(target.ts)
		const swift = target.swift === undefined ? undefined : at(target.swift)

		return [name, { ...target, out: at(target.out), ts, swift }] as const
	})

	return { root, config: { ...config, catalog: at(config.catalog), targets: Object.fromEntries(targets) } }
}
