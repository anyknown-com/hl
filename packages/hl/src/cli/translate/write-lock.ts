import { writeFile } from "../build/write-file"
import { sortKeys } from "./sort-keys"
import type { Lock } from "./types"

export function writeLock(file: string, lock: Lock): void {
	const locales = Object.entries(lock).map(([locale, hashes]) => [locale, sortKeys(hashes)] as const)

	writeFile(file, `${JSON.stringify(sortKeys(Object.fromEntries(locales)), null, "\t")}\n`)
}
