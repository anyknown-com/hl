import { computeRecord } from "./compute-record"
import { readObject } from "./read-object"
import { recordKey } from "./record-key"
import type { Run } from "./run"
import type { Listed, Recorded } from "./types"

export async function recordOf(
	run: Run,
	catalog: string,
	commit: Listed,
	lastTry: boolean,
): Promise<Recorded> {
	const key = recordKey(run.env, catalog, commit.sha)

	return (await readObject<Recorded>(run, key)) ?? computeRecord(run, key, commit, lastTry)
}
