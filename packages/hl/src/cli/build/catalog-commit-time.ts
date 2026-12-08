import { execFileSync } from "node:child_process"
import { relative } from "node:path"

const lastCommitTime = (cwd: string) => {
	try {
		return execFileSync("git", ["log", "-1", "--format=%cI", "--", "."], {
			cwd,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		}).trim()
	} catch {
		return ""
	}
}

export function catalogCommitTime(catalog: string): string {
	const time = lastCommitTime(catalog)

	if (time === "") {
		throw new Error(`no commit touches ${relative(process.cwd(), catalog)}; commit it or pass --built-at`)
	}

	return time
}
