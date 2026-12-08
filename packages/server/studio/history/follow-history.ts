import { loadHistory } from "./load-history"
import { nextFeed } from "./next-feed"
import type { Feed, HistoryFilter } from "./types"

export async function followHistory(
	filter: HistoryFilter,
	cursor: string | null,
	setFeed: (update: (feed: Feed) => Feed) => void,
	current: () => boolean,
): Promise<void> {
	const answer = await loadHistory(filter, cursor)

	if (!current()) return

	setFeed((feed) => nextFeed(feed, answer))

	if (typeof answer === "number" || answer.remaining === 0) return

	return followHistory(filter, answer.cursor, setFeed, current)
}
