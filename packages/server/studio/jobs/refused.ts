import { errorSchema } from "./schemas"
import type { Refused } from "./types"

const UNREACHABLE = "The server could not be reached."

export function refused(status: number, body: unknown): Refused {
	const { error, job } = errorSchema.parse(body)

	if (status === 0) return { kind: "refused", error: UNREACHABLE }

	return { kind: "refused", error: error === "" ? `The server answered ${status}.` : error, job }
}
