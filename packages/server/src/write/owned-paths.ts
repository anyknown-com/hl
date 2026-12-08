import { joinPath, LOCK_FILE } from "@anyknown/hl/core"
import type { Config } from "@anyknown/hl/core"

export function ownedPaths(config: Config): string[] {
	const outputs = Object.values(config.targets).flatMap(({ out, ts, swift }) => [out, ts, swift])

	return [config.catalog, LOCK_FILE, ...outputs].flatMap((path) =>
		path === undefined ? [] : [joinPath(path)],
	)
}
