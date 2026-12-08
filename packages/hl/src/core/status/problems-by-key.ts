import type { Config, Problem } from "../types"
import { problemKey } from "./problem-key"

export function problemsByKey(config: Config, problems: Problem[]): Map<string, Problem[]> {
	const byKey = new Map<string, Problem[]>()

	for (const problem of problems) {
		const key = problemKey(config, problem)

		if (key !== undefined) byKey.set(key, [...(byKey.get(key) ?? []), problem])
	}

	return byKey
}
