import { join } from "node:path"
import { isDeepStrictEqual } from "node:util"
import { MANIFEST, MANIFEST_CACHE_CONTROL, VERSIONS, VERSIONS_CACHE_CONTROL } from "../constants"
import { readJson } from "../project/read-json"
import { buildSchema, manifestSchema, versionsSchema } from "../schemas"
import { targetStore } from "../store/target-store"
import { uploadBundle } from "../store/upload-bundle"
import type { CliOptions } from "../types"

export async function publish(options: CliOptions): Promise<void> {
	const { target, store } = targetStore(options)
	const built = readJson(join(target.out, "build.json"), buildSchema)
	const current = manifestSchema.optional().parse(await store.read(MANIFEST))

	if (current?.builtAt === built.builtAt && isDeepStrictEqual(current.locales, built.locales)) {
		process.stdout.write(`Version ${current.version} is already this build. Nothing to publish.\n`)

		return
	}

	const keys = Object.entries(built.locales).map(([locale, hash]) => `v/${hash}/${locale}.json`)
	const uploaded = await Promise.all(keys.map((key) => uploadBundle(store, target.out, key)))
	const versions = versionsSchema.parse((await store.read(VERSIONS)) ?? [])
	const version = (versions.at(-1)?.version ?? 0) + 1
	const manifest = { version, published: new Date().toISOString(), ...built }

	await store.write(VERSIONS, JSON.stringify([...versions, manifest]), VERSIONS_CACHE_CONTROL)
	await store.write(MANIFEST, JSON.stringify(manifest), MANIFEST_CACHE_CONTROL)

	const count = uploaded.filter(Boolean).length

	process.stdout.write(`Published version ${version}. Uploaded ${count} of ${keys.length} bundles.\n`)
}
