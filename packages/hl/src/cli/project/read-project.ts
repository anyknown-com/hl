import { existsSync, readFileSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { LOCK_FILE } from "../../core/translate/constants"
import type { Config } from "../../core/types"
import { listFiles } from "./list-files"

export function readProject(root: string, config: Config): Map<string, string> {
	const swift = Object.values(config.targets).flatMap((target) =>
		target.swift === undefined ? [] : listFiles(join(root, target.swift), false, ".swift"),
	)

	const paths = [...listFiles(join(root, config.catalog), true, ".json"), ...swift, join(root, LOCK_FILE)]

	return new Map(
		paths
			.filter((path) => existsSync(path))
			.map((path) => [relative(root, path).replaceAll(sep, "/"), readFileSync(path, "utf8")]),
	)
}
