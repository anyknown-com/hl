import { shortHash } from "../short-hash"
import type { Project } from "../types"

export async function sourceHashes({ config, catalog }: Project): Promise<Map<string, string>> {
	const hash = async (fullKey: string) => {
		const versions = config.human.map((locale) => catalog.messages.get(locale)!.get(fullKey) ?? null)

		return [fullKey, await shortHash(JSON.stringify(versions))] as const
	}

	return new Map(await Promise.all([...catalog.messages.get(config.source)!.keys()].map(hash)))
}
