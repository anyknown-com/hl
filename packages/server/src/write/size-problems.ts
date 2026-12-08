import type { Problem } from "@anyknown/hl/core"
import { MAX_KEYS, MAX_MESSAGE_LENGTH } from "./constants"
import type { Change } from "./types"

const problem = (key: string, issue: string): Problem => ({ file: "", key, issue })

export function sizeProblems(change: Change): Problem[] {
	const keys = change.kind === "set" ? Object.keys(change.messages) : change.keys

	const many = `a write changes at most ${MAX_KEYS} keys, not ${keys.length}`

	if (keys.length > MAX_KEYS) return [problem("", many)]
	if (change.kind === "remove") return []

	return Object.entries(change.messages).flatMap(([key, versions]) =>
		Object.entries(versions)
			.filter(([, message]) => message.length > MAX_MESSAGE_LENGTH)
			.map(([locale, message]) =>
				problem(
					key,
					`the ${locale} message has ${message.length} characters, more than ${MAX_MESSAGE_LENGTH}`,
				),
			),
	)
}
