import { readFileSync } from "node:fs"
import { join } from "node:path"
import { BUNDLE_CACHE_CONTROL } from "../constants"
import type { Store } from "../types"

export async function uploadBundle(store: Store, out: string, key: string): Promise<boolean> {
	if (await store.exists(key)) return false

	await store.write(key, readFileSync(join(out, key), "utf8"), BUNDLE_CACHE_CONTROL)

	return true
}
