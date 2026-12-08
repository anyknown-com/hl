import type { Output } from "@anyknown/hl/core"
import type { Project } from "./types"

export function stalePaths({ files, outputs }: Project, output: Output): string[] {
	const owns = (path: string) =>
		output.owned.some((owned) => owned === path || (owned.endsWith("/") && path.startsWith(owned)))

	return [...new Set([...outputs, ...files.keys()])].filter((path) => owns(path) && !output.files.has(path))
}
