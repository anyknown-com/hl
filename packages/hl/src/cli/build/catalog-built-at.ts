import { execFileSync } from "node:child_process"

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

export function catalogBuiltAt(catalog: string): string {
	return lastCommitTime(catalog) || new Date().toISOString()
}
