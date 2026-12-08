import type { SwiftParameter } from "../types"

export function swiftSignature(parameters: SwiftParameter[]): string {
	return parameters.map(({ label, type }) => `${label}: ${type}`).join(", ")
}
