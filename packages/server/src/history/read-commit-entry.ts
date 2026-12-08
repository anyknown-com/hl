import { currentHead } from "../catalog"
import { appToken } from "../github"
import type { Env } from "../types"
import { catalogPaths } from "./catalog-paths"
import { fetchCommit } from "./fetch-commit"
import { historyEntry } from "./history-entry"
import { readVersions } from "./read-versions"
import { recordCommits } from "./record-commits"
import { recordKey } from "./record-key"
import type { HistoryEntry, Recorded } from "./types"

export async function readCommitEntry(env: Env, sha: string): Promise<HistoryEntry | undefined> {
	const paths = catalogPaths(env, (await currentHead(env)).config)
	const cached = await env.STUDIO_BUCKET.get(recordKey(env, paths.catalog, sha))

	const fetched = async () => {
		const commit = await fetchCommit(env, await appToken(env), paths, sha)

		return commit === undefined ? undefined : (await recordCommits(env, paths.catalog, [commit]))[0]
	}

	const record = cached === null ? await fetched() : await cached.json<Recorded>()

	return record === undefined ? undefined : historyEntry(record, await readVersions(env), {})
}
