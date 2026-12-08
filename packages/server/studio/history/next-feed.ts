import type { Feed, HistoryPage } from "./types"

export function nextFeed(feed: Feed, answer: HistoryPage | number): Feed {
	if (typeof answer === "number") return { ...feed, status: answer }

	const pageRead = (feed.remaining > 0 ? feed.pageRead : 0) + answer.scanned

	return {
		entries: [...feed.entries, ...answer.entries],
		cursor: answer.cursor,
		scanned: feed.scanned + answer.scanned,
		remaining: answer.remaining,
		pageRead,
		status: answer.remaining === 0 ? "done" : "loading",
	}
}
