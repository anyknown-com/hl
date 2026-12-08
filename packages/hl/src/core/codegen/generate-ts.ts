import { GENERATED_HEADER, MAP_HELPER, MESSAGE_HELPER } from "../constants"
import type { AccessorLeaf } from "../types"
import { accessorTree } from "./accessor-tree"
import { renderTree } from "./render-tree"

export function generateTs(leaves: AccessorLeaf[]): string {
	const uses = (kind: AccessorLeaf["kind"]) => leaves.some((leaf) => leaf.kind === kind)

	return [
		GENERATED_HEADER,
		`import type { ${uses("message") ? "Hl, MessageArgs" : "Hl"} } from "@anyknown/hl"`,
		"",
		"export function createMessages(hl: Hl) {",
		...(uses("message") ? MESSAGE_HELPER : []),
		...(uses("map") ? MAP_HELPER : []),
		"\treturn {",
		...renderTree(accessorTree(leaves), 2),
		"\t}",
		"}",
		"",
	].join("\n")
}
