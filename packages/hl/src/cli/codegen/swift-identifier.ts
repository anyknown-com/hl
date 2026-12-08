import { SWIFT_KEYWORDS } from "../constants"

export function swiftIdentifier(name: string): string {
	return SWIFT_KEYWORDS.has(name) ? `\`${name}\`` : name
}
