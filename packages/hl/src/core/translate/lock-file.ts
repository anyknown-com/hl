import { LOCK_FILE } from "./constants"
import { sortKeys } from "./sort-keys"
import type { Lock } from "./types"

export function lockFile(lock: Lock): [string, string] {
	const locales = Object.entries(lock).map(([locale, hashes]) => [locale, sortKeys(hashes)] as const)

	return [LOCK_FILE, `${JSON.stringify(sortKeys(Object.fromEntries(locales)), null, "\t")}\n`]
}
