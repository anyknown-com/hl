import { GITHUB_API } from "../../src/constants.ts"
import { GITHUB_HEADERS } from "./constants.ts"
import { ownerSchema } from "./schemas.ts"
import type { Deps, OwnerKind } from "./types.ts"

export async function ownerKind(deps: Pick<Deps, "fetch">, owner: string): Promise<OwnerKind> {
	const response = await deps.fetch(`${GITHUB_API}/users/${owner}`, { headers: GITHUB_HEADERS })

	if (!response.ok) throw new Error(`GitHub has no account ${owner}: HTTP ${response.status}.`)

	return ownerSchema.parse(await response.json()).type
}
