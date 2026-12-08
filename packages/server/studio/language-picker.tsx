import { useState } from "hono/jsx/dom"
import { LAST_LOCALES_KEY, LOCALE_SETS_KEY, PICKER_ID } from "./constants"
import { Icon } from "./icon"
import { LocaleChoices } from "./locale-choices"
import { LocaleSets } from "./locale-sets"
import { pickLocales } from "./pick-locales"
import { readStored } from "./read-stored"
import { SaveLocaleSet } from "./save-locale-set"
import { localeSetsSchema } from "./schemas"
import { store } from "./store"
import type { Catalog, Filter, LocaleSet } from "./types"
import { writtenLocales } from "./written-locales"

type Props = { catalog: Catalog; filter: Filter; onFilter: (filter: Filter) => void }

export function LanguagePicker({ catalog, filter, onFilter }: Props) {
	const [saved, setSaved] = useState(() => readStored(LOCALE_SETS_KEY, localeSetsSchema))
	const [open, setOpen] = useState(false)
	const shown = filter.locales ?? catalog.locales

	const current = (set: LocaleSet) =>
		pickLocales(catalog.locales, set.locales)?.join() === filter.locales?.join()

	const presets = [
		{ name: "All languages", locales: catalog.locales },
		{ name: "Written by people", locales: writtenLocales(catalog) },
	]

	const label = [...presets, ...saved].find(current)?.name ?? shown.join(", ")

	const choose = (locales: string[]) => {
		const picked = pickLocales(catalog.locales, locales)

		store(LAST_LOCALES_KEY, picked)
		onFilter({ ...filter, locales: picked })
	}

	const keep = (sets: LocaleSet[]) => {
		setSaved(sets)
		store(LOCALE_SETS_KEY, sets)
	}

	return (
		<div
			class="language-picker"
			onKeyDown={(event: KeyboardEvent) => open && event.key === "Escape" && event.stopPropagation()}
		>
			<button type="button" class="picker-button" popovertarget={PICKER_ID}>
				<span class="picker-name">Languages</span> <span class="picker-value">{label}</span>
				<Icon name="chevron" />
			</button>
			<div
				id={PICKER_ID}
				class="picker"
				popover="auto"
				role="dialog"
				aria-label="Choose languages"
				onToggle={(event: ToggleEvent) => setOpen(event.newState === "open")}
			>
				<LocaleSets
					presets={presets}
					saved={saved}
					all={catalog.locales}
					current={current}
					onChoose={choose}
					onRemove={(name) => keep(saved.filter((set) => set.name !== name))}
				/>
				<LocaleChoices catalog={catalog} shown={shown} onChoose={choose} />
				<SaveLocaleSet
					onSave={(name) => keep([...saved.filter((set) => set.name !== name), { name, locales: shown }])}
				/>
			</div>
		</div>
	)
}
