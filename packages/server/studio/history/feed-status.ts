import { plural } from "../plural"
import type { Feed } from "./types"

export function feedStatus({ status, cursor, scanned }: Feed, shown: number, nothing: string): string {
	if (status === "loading") return shown === 0 ? "Loading the history…" : "Loading older changes…"
	if (status === 0) return "The history could not be read: the server could not be reached."
	if (typeof status === "number") return `The history could not be read: the server answered ${status}.`
	if (shown > 0) return cursor === null ? `All ${plural(shown, "change")}.` : `${plural(shown, "change")}.`
	if (cursor !== null) return `${nothing} in the latest ${plural(scanned, "commit")}.`

	return `${nothing}.`
}
