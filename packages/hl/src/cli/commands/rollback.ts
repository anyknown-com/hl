import { MANIFEST, MANIFEST_CACHE_CONTROL, VERSIONS } from "../../core/constants"
import { versionsSchema } from "../../core/schemas"
import { targetStore } from "../store/target-store"
import type { CliOptions } from "../types"

export async function rollback(options: CliOptions): Promise<void> {
	const { store } = targetStore(options)
	const versions = versionsSchema.parse((await store.read(VERSIONS)) ?? [])
	const manifest = versions.find((entry) => String(entry.version) === options.to)

	if (manifest === undefined) throw new Error(`--to must name a version in ${VERSIONS}`)

	await store.write(MANIFEST, JSON.stringify(manifest), MANIFEST_CACHE_CONTROL)
	process.stdout.write(`The manifest now names version ${manifest.version}.\n`)
}
