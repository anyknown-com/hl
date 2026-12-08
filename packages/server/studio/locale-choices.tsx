import { ROLE_LABELS } from "./constants"
import { localeName } from "./locale-name"
import { localeRole } from "./locale-role"
import type { Catalog } from "./types"

type Props = { catalog: Catalog; shown: string[]; onChoose: (locales: string[]) => void }

export function LocaleChoices({ catalog, shown, onChoose }: Props) {
	const toggle = (locale: string) => (event: Event) =>
		onChoose(
			(event.currentTarget as HTMLInputElement).checked
				? [...shown, locale]
				: shown.filter((other) => other !== locale),
		)

	return (
		<fieldset class="picker-group">
			<legend>Languages</legend>
			{catalog.locales.map((locale) => (
				<label key={locale} class="choice">
					<input
						type="checkbox"
						value={locale}
						checked={shown.includes(locale)}
						disabled={shown.length === 1 && shown[0] === locale}
						onChange={toggle(locale)}
					/>
					<span class="language">{localeName(locale)}</span> <span class="code">{locale}</span>{" "}
					<span class="role">{ROLE_LABELS[localeRole(catalog, locale)]}</span>
				</label>
			))}
		</fieldset>
	)
}
