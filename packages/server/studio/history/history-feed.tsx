import type { Catalog } from "../types"
import { feedStatus } from "./feed-status"
import { HistoryItem } from "./history-item"
import { narrowEntries } from "./narrow-entries"
import type { HistoryActions, HistoryFilter } from "./types"
import { useHistory } from "./use-history"

type Props = {
	filter: HistoryFilter
	only?: string
	locales: string[]
	nothing: string
	catalog: Catalog
	actions: HistoryActions
}

export function HistoryFeed({ filter, only, locales, nothing, catalog, actions }: Props) {
	const { feed, start, more } = useHistory(filter)
	const entries = narrowEntries(feed.entries, only, locales)
	const failed = typeof feed.status === "number"

	return (
		<div class="history-feed" ref={start}>
			{entries.length > 0 && (
				<ol class="history-list">
					{entries.map((entry) => (
						<HistoryItem
							key={entry.sha}
							entry={entry}
							catalog={catalog}
							showKeys={only === undefined}
							actions={actions}
						/>
					))}
				</ol>
			)}
			<div class="history-foot">
				<p class="history-status" role="status">
					{feedStatus(feed, entries.length, nothing)}
				</p>
				{(failed || (feed.status === "done" && feed.cursor !== null)) && (
					<button type="button" onClick={more}>
						{failed ? "Try again" : "Show older changes"}
					</button>
				)}
			</div>
		</div>
	)
}
