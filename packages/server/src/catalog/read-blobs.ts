import { BLOB_BATCH } from "../constants"
import type { Env } from "../types"
import { readBlobBatch } from "./read-blob-batch"

export async function readBlobs(env: Env, token: string, oids: string[]): Promise<string[]> {
	const texts: string[] = []

	for (let start = 0; start < oids.length; start += BLOB_BATCH) {
		// oxlint-disable-next-line no-await-in-loop
		texts.push(...(await readBlobBatch(env, token, oids.slice(start, start + BLOB_BATCH))))
	}

	return texts
}
