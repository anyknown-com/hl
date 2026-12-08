import type { WriteResult } from "../write/types"
import type { Job, JobEntry } from "./types"

const ERRORS = {
	conflict: "The branch moved twice while committing.",
	forbidden: "GitHub refused the commit.",
} as const

export function writtenEnd(result: WriteResult): [Partial<Job>, JobEntry] {
	switch (result.status) {
		case "committed": {
			const { commit, url } = result
			const translated = Object.values(result.translated).reduce((sum, count) => sum + count, 0)

			return [
				{ status: "done", commit, url, translated },
				{ type: "committed", commit, url, translated },
			]
		}
		case "problems":
			return [{ status: "failed" }, { type: "problems", problems: result.problems }]
		case "limited":
			return [
				{ status: "failed", error: result.error },
				{ type: "error", error: result.error },
			]
		default: {
			const error = ERRORS[result.status]

			return [
				{ status: "failed", error },
				{ type: "error", error },
			]
		}
	}
}
