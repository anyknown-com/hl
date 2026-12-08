import { execFileSync } from "node:child_process"
import { relative } from "node:path"

export function catalogCommitTime(catalog: string): string {
	const time = execFileSync("git", ["log", "-1", "--format=%cI", "--", "."], {
		cwd: catalog,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
	}).trim()

	if (time === "") {
		throw new Error(`no commit touches ${relative(process.cwd(), catalog)}; commit it or pass --built-at`)
	}

	return time
}
