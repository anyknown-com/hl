import { useMemo, useRef, useState } from "hono/jsx/dom"
import { followHistory } from "./follow-history"
import type { Feed, HistoryFilter } from "./types"

const EMPTY: Feed = { entries: [], cursor: null, scanned: 0, remaining: 0, pageRead: 0, status: "loading" }

export function useHistory(filter: HistoryFilter) {
	const [feed, setFeed] = useState(EMPTY)
	const turnRef = useRef(0)
	const query = JSON.stringify(filter)

	const start = useMemo(() => {
		const asked = JSON.parse(query) as HistoryFilter

		return (element: HTMLElement | null) => {
			if (element === null) return

			const mine = ++turnRef.current

			void followHistory(asked, null, setFeed, () => turnRef.current === mine)

			return () => {
				turnRef.current++
			}
		}
	}, [query])

	const more = () => {
		const mine = ++turnRef.current

		setFeed((current) => ({ ...current, status: "loading" }))
		void followHistory(filter, feed.cursor, setFeed, () => turnRef.current === mine)
	}

	const stop = () => {
		turnRef.current++
		setFeed((current) => ({ ...current, status: "stopped" }))
	}

	return { feed, start, more, stop }
}
