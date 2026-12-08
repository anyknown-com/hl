import type { Published, Versions } from "./types"

export function publishedIn(versions: Versions, builtAt: string): Published | null {
	const at = Date.parse(builtAt)
	const exact = versions.find((version) => Date.parse(version.builtAt) === at)
	const found = exact ?? versions.find((version) => Date.parse(version.builtAt) > at)

	return found === undefined ? null : { version: found.version, exact: found === exact }
}
