import { FilterLink } from "./filter-link"
import { LanguageProgress } from "./language-progress"
import { localeName } from "./locale-name"
import type { Catalog, Filter, Progress } from "./types"

type Props = {
	catalog: Catalog
	progress: Record<string, Progress>
	total: number
	filter: Filter
	onFilter: (filter: Filter) => void
}

export function LanguageList({ catalog, progress, total, filter, onFilter }: Props) {
	return (
		<section class="group languages" aria-labelledby="languages-heading">
			<h2 id="languages-heading">Languages</h2>
			<ul>
				<li>
					<FilterLink
						to={{ ...filter, locale: undefined }}
						current={filter.locale === undefined}
						onFilter={onFilter}
					>
						<span class="label">All languages</span>
					</FilterLink>
				</li>
				{catalog.locales.map((locale) => (
					<li key={locale}>
						<FilterLink to={{ ...filter, locale }} current={filter.locale === locale} onFilter={onFilter}>
							<span class="label">{localeName(locale)}</span>
							<span class="code">{locale}</span>
							<LanguageProgress
								progress={progress[locale]}
								total={total}
								source={locale === catalog.source}
							/>
						</FilterLink>
					</li>
				))}
			</ul>
		</section>
	)
}
