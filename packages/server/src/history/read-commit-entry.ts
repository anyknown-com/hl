import type { Env } from "../types"
import { catalogPaths } from "./catalog-paths"
import { computeRecord } from "./compute-record"
import { fetchCommit } from "./fetch-commit"
import { historyEntry } from "./history-entry"
import { readObject } from "./read-object"
import { readVersions } from "./read-versions"
import { recordKey } from "./record-key"
import { startRun } from "./start-run"
import type { HistoryEntry, Recorded } from "./types"

export async function readCommitEntry(
	env: Env,
	reader: string,
	sha: string,
): Promise<HistoryEntry | undefined> {
	const run = startRun(env, reader)
	const paths = catalogPaths(env, (await run.head()).config)
	const key = recordKey(env, paths.catalog, sha)
	const versions = await readVersions(run)

	const fetched = async () => {
		const commit = await fetchCommit(run, paths, sha)

		return commit === undefined ? undefined : computeRecord(run, key, commit)
	}

	const record = (await readObject<Recorded>(run, key)) ?? (await fetched())

	return record === undefined ? undefined : historyEntry(record, versions, {})
}
