import type { AccessorLeaf } from "../types"
import { swiftParameters } from "./swift-parameters"
import { swiftSignature } from "./swift-signature"

export function leafSignature({ kind, args, message }: AccessorLeaf, swift: boolean): string {
	const ts = args === "" ? kind : args

	return swift && kind === "message" ? `${ts}, Swift (${swiftSignature(swiftParameters(message))})` : ts
}
