import { FilterLink } from "./filter-link"
import type { Filter } from "./types"

type Props = { counts: [string, number][]; total: number; filter: Filter; onFilter: (filter: Filter) => void }

export function NamespaceList({ counts, total, filter, onFilter }: Props) {
	const item = (namespace: string | undefined, label: string, count: number) => (
		<li key={label}>
			<FilterLink to={{ ...filter, namespace }} current={filter.namespace === namespace} onFilter={onFilter}>
				<span class={namespace === undefined ? "label" : "label mono"}>{label}</span>
				<span class="total">{count.toLocaleString("en")}</span>
			</FilterLink>
		</li>
	)

	return (
		<section class="group namespaces" aria-labelledby="namespaces-heading">
			<h2 id="namespaces-heading">Namespaces</h2>
			<ul>
				{item(undefined, "All keys", total)}
				{counts.map(([namespace, count]) => item(namespace, namespace, count))}
			</ul>
		</section>
	)
}
