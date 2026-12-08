import {
	BUNDLE_CACHE_CONTROL,
	MANIFEST,
	MANIFEST_CACHE_CONTROL,
	VERSIONS,
	VERSIONS_CACHE_CONTROL,
} from "../constants"
import { manifestSchema, versionsSchema } from "../schemas"
import { shortHash } from "../short-hash"
import type { Build, Published, Store } from "../types"
import { isBundle } from "./is-bundle"

const sameLocales = (a: Build["locales"], b: Build["locales"]) =>
	Object.keys(a).length === Object.keys(b).length &&
	Object.entries(a).every(([locale, hash]) => b[locale] === hash)

export async function publishBuild(
	store: Store,
	built: Build,
	readBundles: (keys: string[]) => Promise<string[]>,
): Promise<Published> {
	const current = manifestSchema.optional().parse(await store.read(MANIFEST))

	if (current?.builtAt === built.builtAt && sameLocales(current.locales, built.locales)) {
		return { status: "unchanged", version: current.version }
	}

	const keys = Object.entries(built.locales).map(([locale, hash]) => `v/${hash}/${locale}.json`)
	const present = await Promise.all(keys.map((key) => store.exists(key)))
	const missing = keys.filter((_, index) => !present[index])
	const bodies = await readBundles(missing)
	const broken = missing.find((_, index) => !isBundle(bodies[index]))

	if (broken !== undefined) throw new Error(`${broken} is not an hl bundle. Run hl build again.`)

	const hashes = await Promise.all(bodies.map(shortHash))
	const forged = missing.find((key, index) => key.split("/")[1] !== hashes[index])

	if (forged !== undefined) throw new Error(`${forged}: the bytes do not match the hash in the name`)

	await Promise.all(missing.map((key, index) => store.write(key, bodies[index], BUNDLE_CACHE_CONTROL)))

	const versions = versionsSchema.parse((await store.read(VERSIONS)) ?? [])
	const version = (versions.at(-1)?.version ?? 0) + 1
	const manifest = { version, published: new Date().toISOString(), ...built }

	await store.write(VERSIONS, JSON.stringify([...versions, manifest]), VERSIONS_CACHE_CONTROL)
	await store.write(MANIFEST, JSON.stringify(manifest), MANIFEST_CACHE_CONTROL)

	return { status: "published", version, uploaded: missing.length, total: keys.length }
}
