import { useMemo } from "hono/jsx/dom"
import { LanguageList } from "./language-list"
import { localeProgress } from "./locale-progress"
import { namespaceCounts } from "./namespace-counts"
import { namespaceOf } from "./namespace-of"
import { NamespaceList } from "./namespace-list"
import type { Catalog, Entry, Filter } from "./types"

type Props = {
	catalog: Catalog
	entries: Entry[]
	filter: Filter
	onFilter: (filter: Filter) => void
	onRun?: () => void
}

export function Sidebar({ catalog, entries, filter, onFilter, onRun }: Props) {
	const { namespace } = filter
	const counts = useMemo(() => namespaceCounts(entries), [entries])

	const progress = useMemo(() => {
		const scope =
			namespace === undefined ? entries : entries.filter(({ key }) => namespaceOf(key) === namespace)

		return { total: scope.length, locales: localeProgress(scope, catalog.locales) }
	}, [entries, namespace, catalog.locales])

	return (
		<nav class="sidebar" aria-label="Catalog">
			<NamespaceList counts={counts} total={entries.length} filter={filter} onFilter={onFilter} />
			<LanguageList
				catalog={catalog}
				locales={filter.locales ?? catalog.locales}
				progress={progress.locales}
				total={progress.total}
			/>
			{onRun !== undefined && (
				<div class="group run-group">
					<button type="button" class="run-start" onClick={onRun}>
						Translate missing…
					</button>
				</div>
			)}
		</nav>
	)
}
