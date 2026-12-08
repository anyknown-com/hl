import type { Feed, HistoryPage } from "./types"

export function nextFeed(feed: Feed, answer: HistoryPage | number): Feed {
	if (typeof answer === "number") return { ...feed, status: answer }

	return {
		entries: [...feed.entries, ...answer.entries],
		cursor: answer.cursor,
		scanned: feed.scanned + answer.scanned,
		status: "done",
	}
}
