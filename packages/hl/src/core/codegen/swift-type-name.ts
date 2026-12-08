import { swiftWords } from "./swift-words"

export function swiftTypeName(segment: string): string {
	const name = swiftWords(segment)
		.map((word) => word[0]!.toUpperCase() + word.slice(1))
		.join("")

	return /^\p{L}/u.test(name) ? name : `_${name}`
}
