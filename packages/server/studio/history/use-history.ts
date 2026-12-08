import { useMemo, useState } from "hono/jsx/dom"
import { loadHistory } from "./load-history"
import { nextFeed } from "./next-feed"
import type { Feed, HistoryFilter } from "./types"

const EMPTY: Feed = { entries: [], cursor: null, scanned: 0, status: "loading" }

export function useHistory(filter: HistoryFilter) {
	const [feed, setFeed] = useState(EMPTY)
	const query = JSON.stringify(filter)

	const start = useMemo(() => {
		const asked = JSON.parse(query) as HistoryFilter

		return (element: HTMLElement | null) => {
			if (element === null) return

			let live = true

			void loadHistory(asked, null).then((answer) => live && setFeed(nextFeed(EMPTY, answer)))

			return () => {
				live = false
			}
		}
	}, [query])

	const more = async () => {
		setFeed((current) => ({ ...current, status: "loading" }))

		const answer = await loadHistory(filter, feed.cursor)

		setFeed((current) => nextFeed(current, answer))
	}

	return { feed, start, more }
}
