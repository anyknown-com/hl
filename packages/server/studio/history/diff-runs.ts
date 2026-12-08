import type { Run, Token } from "./types"

export function diffRuns(tokens: Token[], kept: boolean[]): Run[] {
	const runs: Run[] = []

	tokens.forEach((token, index) => {
		const last = runs.at(-1)

		if (last?.changed === !kept[index]) last.tokens.push(token)
		else runs.push({ changed: !kept[index], tokens: [token] })
	})

	return runs
}
