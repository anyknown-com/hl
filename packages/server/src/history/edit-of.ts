import type { Edit } from "./types"

export function editOf(before: string | undefined, after: string | undefined): Edit | undefined {
	if (before === after) return undefined
	if (before === undefined) return { kind: "added", after }
	if (after === undefined) return { kind: "removed", before }

	return { kind: "changed", before, after }
}
