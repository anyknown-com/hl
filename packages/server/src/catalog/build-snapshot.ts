import { catalogStatus, configSchema, joinPath, LOCK_FILE } from "@anyknown/hl/core"
import type { Env, Head, Snapshot } from "../types"
import { readBlobs } from "./read-blobs"
import { readTree } from "./read-tree"

export async function buildSnapshot(env: Env, token: string, head: Head): Promise<Snapshot> {
	const config = configSchema.parse(JSON.parse(head.config))
	const tree = await readTree(env, token, head.catalog)

	const catalog = tree
		.filter((entry) => entry.path.endsWith(".json"))
		.map((entry) => [joinPath(config.catalog, entry.path), entry.sha] as const)

	const blobs = head.lock === null ? catalog : [...catalog, [LOCK_FILE, head.lock] as const]
	const oids = blobs.map(([, oid]) => oid)
	const texts = await readBlobs(env, token, oids)
	const files = new Map(blobs.map(([path], index) => [path, texts[index]]))
	const status = await catalogStatus({ config, files })

	return { source: config.source, human: config.human, locales: config.locales, ...status }
}
