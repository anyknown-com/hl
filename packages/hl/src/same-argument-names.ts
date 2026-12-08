import { argumentNames } from "./message"
import type { MessageNode } from "./message"

export function sameArgumentNames(a: MessageNode[], b: MessageNode[]): boolean {
	const left = argumentNames(a)
	const right = argumentNames(b)

	return left.length === right.length && left.every((name) => right.includes(name))
}
