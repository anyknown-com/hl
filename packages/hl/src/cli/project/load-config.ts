import { dirname, resolve } from "node:path"
import { configSchema } from "../schemas"
import type { Config } from "../types"
import { readJson } from "./read-json"

export function loadConfig(file: string): Config {
	const config = readJson(file, configSchema)
	const at = (path: string) => resolve(dirname(file), path)

	const targets = Object.entries(config.targets).map(([name, target]) => {
		const ts = target.ts === undefined ? undefined : at(target.ts)
		const swift = target.swift === undefined ? undefined : at(target.swift)

		return [name, { ...target, out: at(target.out), ts, swift }] as const
	})

	return { ...config, catalog: at(config.catalog), targets: Object.fromEntries(targets) }
}
