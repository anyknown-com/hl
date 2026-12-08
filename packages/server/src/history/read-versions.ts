import type { Env } from "../types"
import { versionsSchema } from "./schemas"
import type { Versions } from "./types"

export async function readVersions(env: Env): Promise<Versions> {
	const stored = await env.PUBLIC_BUCKET.get(`${env.PUBLISH_PROJECT}/${env.PUBLISH_TARGET}/versions.json`)

	return versionsSchema.catch([]).parse(stored === null ? [] : await stored.json())
}
