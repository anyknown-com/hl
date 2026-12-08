import { useState } from "hono/jsx/dom"
import { HISTORY_PATH } from "../constants"
import type { Catalog } from "../types"
import { HistoryFeed } from "./history-feed"
import { HistoryFilters } from "./history-filters"
import { historySearch } from "./history-search"
import { readHistoryFilter } from "./read-history-filter"
import type { HistoryActions, HistoryFilter } from "./types"

type Props = { catalog: Catalog; locales: string[]; actions: HistoryActions }

export function HistoryView({ catalog, locales, actions }: Props) {
	const [filter, setFilter] = useState(() => readHistoryFilter(location.search, locales))
	const search = historySearch(filter)

	const changeFilter = (next: HistoryFilter) => {
		setFilter(next)
		history.replaceState(null, "", `${HISTORY_PATH}${historySearch(next)}`)
	}

	return (
		<main class="history-pane" id="history" aria-labelledby="history-heading">
			<header class="history-head">
				<h2 id="history-heading">History</h2>
				<HistoryFilters filter={filter} locales={locales} onFilter={changeFilter} />
			</header>
			<div class="history-scroll">
				<HistoryFeed
					key={search}
					filter={filter}
					locales={locales}
					nothing={search === "" ? "No catalog changes yet" : "No changes match these filters"}
					catalog={catalog}
					actions={{ ...actions, onAuthor: (author) => changeFilter({ ...filter, author }) }}
				/>
			</div>
		</main>
	)
}
