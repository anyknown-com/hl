import { argumentList } from "./argument-list"

export function takesArguments(message: string): boolean {
	const names = argumentList(message)

	return typeof names === "string" && names !== ""
}
