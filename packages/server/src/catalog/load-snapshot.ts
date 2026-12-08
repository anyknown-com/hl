import { appToken } from "../github"
import type { Env, Head, Snapshot } from "../types"
import { buildSnapshot } from "./build-snapshot"

export async function loadSnapshot(env: Env, head: Head): Promise<Snapshot> {
	const cached = await env.STUDIO_BUCKET.get(head.key)

	if (cached !== null) return cached.json<Snapshot>()

	const snapshot = await buildSnapshot(env, await appToken(env), head)

	await env.STUDIO_BUCKET.put(head.key, JSON.stringify(snapshot), {
		httpMetadata: { contentType: "application/json" },
	})

	return snapshot
}
