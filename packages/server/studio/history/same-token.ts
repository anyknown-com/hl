import type { Token } from "./types"

export function sameToken(a: Token, b: Token): boolean {
	return a.kind === b.kind && a.text === b.text
}
