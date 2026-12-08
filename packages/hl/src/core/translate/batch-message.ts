import { splitKey } from "../project/split-key"
import type { Project } from "../types"
import type { BatchMessage } from "./types"

export function batchMessage({ config, catalog }: Project, fullKey: string): BatchMessage {
	const [namespace, key] = splitKey(fullKey)
	const versions = config.human.map((locale) => [locale, catalog.messages.get(locale)!.get(fullKey)] as const)

	return {
		key,
		versions: Object.fromEntries(versions),
		description: catalog.meta.get(namespace)?.descriptions?.[key],
	}
}
