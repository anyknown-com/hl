import { parseMessage } from "../../message"
import type { SwiftParameter } from "../types"
import { argumentTypes } from "./argument-types"
import { swiftIdentifier } from "./swift-identifier"
import { swiftMemberName } from "./swift-member-name"
import { swiftString } from "./swift-string"

export function swiftParameters(message: string): SwiftParameter[] {
	const types = new Map<string, SwiftParameter["type"]>()

	for (const [name, type] of argumentTypes(parseMessage(message))) {
		if (types.get(name) !== "Int") types.set(name, type === "number" ? "Int" : "String")
	}

	return [...types].map(([name, type]) => {
		const label = swiftIdentifier(swiftMemberName(name))
		const value = type === "Int" ? `.number(Double(${label}))` : `.string(${label})`

		return { label, type, entry: `${swiftString(name)}: ${value}` }
	})
}
