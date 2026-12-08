import { SWIFT_INDENT } from "../constants"
import type { Config, Target } from "../types"
import { swiftString } from "./swift-string"

export function renderSwiftStore(config: Config, target: Target): string[] {
	const argument = SWIFT_INDENT.repeat(2)
	const path = swiftString(target.swiftBundledPath)

	return [
		`${SWIFT_INDENT}static let store = HLStore.shared.configuredIfNeeded(`,
		`${argument}project: ${swiftString(config.project)},`,
		`${argument}locales: [${config.locales.map(swiftString).join(", ")}],`,
		`${argument}sourceLocale: ${swiftString(config.source)},`,
		`${argument}fallbackLocale: ${swiftString(config.fallback)},`,
		`${argument}bundled: Bundle.${target.swiftBundle}.resourceURL?.appending(path: ${path})`,
		`${SWIFT_INDENT})`,
	]
}
