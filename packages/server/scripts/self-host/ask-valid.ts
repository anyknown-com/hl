import type { Asking } from "./types.ts"

export async function askValid(
	deps: Asking,
	question: string,
	fallback: string,
	pattern: RegExp,
): Promise<string> {
	const answer = await deps.ask(question, fallback)

	if (pattern.test(answer)) return answer

	deps.print(`"${answer}" does not fit here.`)

	return askValid(deps, question, fallback, pattern)
}
