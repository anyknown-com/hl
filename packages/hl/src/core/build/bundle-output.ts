import { joinPath } from "../path/join-path"
import { shortHash } from "../short-hash"
import type { Messages, Output } from "../types"

export async function bundleOutput(
	out: string,
	builtAt: string,
	locales: Map<string, Messages>,
): Promise<Output> {
	const bundles = await Promise.all(
		[...locales].map(async ([locale, messages]) => {
			const bytes = JSON.stringify({ builtAt, messages: Object.fromEntries(messages) })

			return { locale, bytes, hash: await shortHash(bytes) }
		}),
	)

	const files = bundles.flatMap(({ locale, bytes, hash }) => [
		[joinPath(out, "v", hash, `${locale}.json`), bytes] as const,
		[joinPath(out, "bundled", `${locale}.json`), bytes] as const,
	])

	const manifest = { builtAt, locales: Object.fromEntries(bundles.map(({ locale, hash }) => [locale, hash])) }
	const build = joinPath(out, "build.json")

	return {
		files: new Map([...files, [build, `${JSON.stringify(manifest, null, "\t")}\n`]]),
		owned: [`${joinPath(out, "v")}/`, `${joinPath(out, "bundled")}/`, build],
	}
}
