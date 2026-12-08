import { readBlobBatch } from "../catalog/read-blob-batch"
import type { Env } from "../types"
import { HISTORY_BLOB_BATCH, PARALLEL_READS } from "./constants"
import { inChunks } from "./in-chunks"

export async function readBlobTexts(
	env: Env,
	token: string,
	oids: (string | undefined)[],
): Promise<(oid: string | undefined) => string | undefined> {
	const blobs = [...new Set(oids)].filter((oid) => oid !== undefined)

	const batches = [...Array(Math.ceil(blobs.length / HISTORY_BLOB_BATCH)).keys()].map((index) =>
		blobs.slice(index * HISTORY_BLOB_BATCH, (index + 1) * HISTORY_BLOB_BATCH),
	)

	const texts = (await inChunks(batches, PARALLEL_READS, (batch) => readBlobBatch(env, token, batch))).flat()
	const found = new Map(blobs.map((oid, index) => [oid, texts[index]]))

	return (oid) => (oid === undefined ? undefined : found.get(oid))
}
