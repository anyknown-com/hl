import { parseMessage } from "../../message"
import type { ArgumentType } from "../types"
import { argumentTypes } from "./argument-types"
import { propertyName } from "./property-name"

export function argsType(message: string): string {
	const types = new Map<string, ArgumentType>()

	for (const [name, type] of argumentTypes(parseMessage(message))) {
		if (types.get(name) !== "number") types.set(name, type)
	}

	const fields = [...types.keys()].toSorted().map((name) => `${propertyName(name)}: ${types.get(name)}`)

	return fields.length === 0 ? "" : `{ ${fields.join("; ")} }`
}
