import { HISTORY_BLOB_BATCH, PARALLEL_READS } from "./constants"
import { fetchBlobs } from "./fetch-blobs"
import { chunks } from "./chunks"
import { inChunks } from "./in-chunks"
import type { Run } from "./run"

export async function readBlobTexts(
	run: Run,
	oids: (string | undefined)[],
): Promise<(oid: string | undefined) => string | undefined> {
	const blobs = [...new Set(oids)].filter((oid) => oid !== undefined)

	const batches = chunks(blobs, HISTORY_BLOB_BATCH)

	const token = batches.length === 0 ? "" : await run.token()

	run.budget.spend(batches.length)

	const texts = (await inChunks(batches, PARALLEL_READS, (batch) => fetchBlobs(run, token, batch))).flat()
	const found = new Map(blobs.map((oid, index) => [oid, texts[index]]))

	return (oid) => (oid === undefined ? undefined : found.get(oid))
}
