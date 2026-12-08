import { problemAt } from "../check/problem-at"
import type { Config, Files, Problem } from "../types"
import { accessorSignatures } from "./accessor-signatures"

export function accessorChanges(config: Config, before: Files, after: Files): Problem[] {
	const now = accessorSignatures({ config, files: after })
	const at = (key: string, issue: string) => problemAt(config.catalog, config.source, key, issue)

	return [...accessorSignatures({ config, files: before })].flatMap(([key, signature]) => {
		const next = now.get(key)

		if (next === signature) return []
		if (next === undefined) return [at(key, "removes an accessor that code calls")]

		return [at(key, `changes the accessor from ${signature} to ${next}`)]
	})
}
