import { plural } from "../plural"
import type { Feed } from "./types"

export function feedStatus(feed: Feed, shown: number, nothing: string): string {
	const { status, cursor, scanned, remaining, pageRead } = feed
	const progress = `${pageRead} of ${plural(pageRead + remaining, "commit")}`

	if (status === "loading" && remaining > 0) return `Reading the history: ${progress}…`
	if (status === "loading") return shown === 0 ? "Loading the history…" : "Loading older changes…"
	if (status === "stopped") return `Stopped after ${progress}.`
	if (status === 0) return "The history could not be read: the server could not be reached."
	if (status === 429) return "You read a lot of new history in the last minute. Try again in a minute."
	if (typeof status === "number") return `The history could not be read: the server answered ${status}.`
	if (shown > 0) return cursor === null ? `All ${plural(shown, "change")}.` : `${plural(shown, "change")}.`
	if (cursor !== null) return `${nothing} in the latest ${plural(scanned, "commit")}.`

	return `${nothing}.`
}
