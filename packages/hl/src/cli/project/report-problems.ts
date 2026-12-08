import { join, relative } from "node:path"
import { problemLine } from "../../core/check/problem-line"
import type { Problem } from "../../core/types"

export function reportProblems(root: string, problems: Problem[]): void {
	if (problems.length === 0) return

	const line = (problem: Problem) =>
		problemLine({ ...problem, file: relative(process.cwd(), join(root, problem.file)) })

	process.stdout.write(`${problems.map(line).join("\n")}\n`)
	process.exitCode = 1
}
