import { LanguageProgress } from "./language-progress"
import { localeName } from "./locale-name"
import type { Catalog, Progress } from "./types"

type Props = { catalog: Catalog; locales: string[]; progress: Record<string, Progress>; total: number }

export function LanguageList({ catalog, locales, progress, total }: Props) {
	return (
		<section class="group languages" aria-labelledby="languages-heading">
			<h2 id="languages-heading">Languages</h2>
			<ul>
				{locales.map((locale) => (
					<li key={locale} class="item">
						<span class="label">{localeName(locale)}</span>
						<span class="code">{locale}</span>
						<LanguageProgress progress={progress[locale]} total={total} source={locale === catalog.source} />
					</li>
				))}
			</ul>
		</section>
	)
}
