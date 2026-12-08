import type { z } from "zod"
import { builtAt } from "./built-at"
import type { commitNodeSchema } from "./schemas"
import type { Listed } from "./types"

export function toListed(node: z.output<typeof commitNodeSchema>): Listed {
	const login = node.author?.user?.login

	return {
		sha: node.oid,
		url: node.url,
		date: node.committedDate,
		message: node.message,
		author: { name: node.author?.name ?? login ?? "Unknown", login },
		builtAt: builtAt(node.build?.object?.text),
		catalog: node.catalog?.oid ?? null,
		parent: node.parents.nodes[0]?.catalog?.oid ?? null,
	}
}
