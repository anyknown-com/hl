import { createHash } from "node:crypto"
import { HASH_LENGTH } from "../constants"
import type { Catalog } from "../types"

export function sourceHash(catalog: Catalog, human: string[], fullKey: string): string {
	const versions = human.map((locale) => catalog.messages.get(locale)!.get(fullKey) ?? null)

	return createHash("sha256").update(JSON.stringify(versions)).digest("hex").slice(0, HASH_LENGTH)
}
