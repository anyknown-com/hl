import type { Feed } from "./types"

export function feedAction({ status, cursor }: Feed): string | undefined {
	if (typeof status === "number") return "Try again"
	if (status === "loading") return "Stop"
	if (status === "stopped") return "Continue"

	return status === "done" && cursor !== null ? "Show older changes" : undefined
}
