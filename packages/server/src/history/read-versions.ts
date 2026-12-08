import { versionsSchema } from "./schemas"
import type { Run } from "./run"
import type { Versions } from "./types"

export async function readVersions({ env, budget }: Run): Promise<Versions> {
	budget.spend()

	const stored = await env.PUBLIC_BUCKET.get(`${env.PUBLISH_PROJECT}/${env.PUBLISH_TARGET}/versions.json`)

	return versionsSchema.catch([]).parse(stored === null ? [] : await stored.json())
}
