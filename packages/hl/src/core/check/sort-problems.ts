import type { Problem } from "../types"
import { problemLine } from "./problem-line"

export function sortProblems(problems: Problem[]): Problem[] {
	return problems.toSorted((a, b) => (problemLine(a) < problemLine(b) ? -1 : 1))
}
