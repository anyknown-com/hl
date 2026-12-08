import { batchMessage } from "./batch-message"
import { NOT_TRANSLATED, SOURCE_CHANGED } from "./constants"
import type { BatchResult, TranslateRun } from "./types"

export function freshResult(
	run: TranslateRun,
	targets: string[],
	{ batch, translated }: BatchResult,
): BatchResult {
	const sent = new Map(batch.messages.map(({ key, versions }) => [key, JSON.stringify(versions)] as const))
	const current = (key: string) => JSON.stringify(batchMessage(run, `${batch.namespace}.${key}`).versions)

	const problem = (key: string) => {
		if (!targets.includes(batch.targetLocale)) return NOT_TRANSLATED

		return current(key) === sent.get(key) ? undefined : SOURCE_CHANGED
	}

	const checked = [...translated].map(([key, message]) => [key, message, problem(key)] as const)

	return {
		batch,
		translated: new Map(
			checked.flatMap(([key, message, issue]) => (issue === undefined ? [[key, message]] : [])),
		),
		failed: new Map(checked.flatMap(([key, , issue]) => (issue === undefined ? [] : [[key, issue]]))),
	}
}
