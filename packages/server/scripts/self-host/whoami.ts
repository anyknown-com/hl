import { whoamiSchema } from "./schemas.ts"
import type { Account, Deps } from "./types.ts"

export async function whoami(deps: Pick<Deps, "wrangler">): Promise<Account[]> {
	const read = async () => whoamiSchema.parse(JSON.parse(await deps.wrangler(["whoami", "--json"]))).accounts

	return read().catch(async () => {
		await deps.wrangler(["login"], { live: true })

		return read()
	})
}
