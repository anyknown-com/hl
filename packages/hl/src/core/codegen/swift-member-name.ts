import { swiftTypeName } from "./swift-type-name"

export function swiftMemberName(segment: string): string {
	const name = swiftTypeName(segment)

	return name[0]!.toLowerCase() + name.slice(1)
}
