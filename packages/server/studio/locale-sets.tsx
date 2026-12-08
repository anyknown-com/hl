import { PICKER_ID } from "./constants"
import { Icon } from "./icon"
import type { LocaleSet } from "./types"

type Props = {
	presets: LocaleSet[]
	saved: LocaleSet[]
	all: string[]
	current: (set: LocaleSet) => boolean
	onChoose: (locales: string[]) => void
	onRemove: (name: string) => void
}

export function LocaleSets({ presets, saved, all, current, onChoose, onRemove }: Props) {
	const count = (set: LocaleSet) => all.filter((locale) => set.locales.includes(locale)).length || all.length

	const remove = (name: string) => {
		document.getElementById(PICKER_ID)?.querySelector<HTMLElement>(".set-choose")?.focus()
		onRemove(name)
	}

	const item = (set: LocaleSet, own: boolean) => (
		<li key={own ? `own:${set.name}` : set.name} class="set">
			<button
				type="button"
				class="set-choose"
				aria-current={current(set) ? "true" : undefined}
				popovertarget={PICKER_ID}
				popovertargetaction="hide"
				onClick={() => onChoose(set.locales)}
			>
				<span class="label">{set.name}</span> <span class="total">{count(set)}</span>
			</button>
			{own && (
				<button
					type="button"
					class="icon-button"
					aria-label={`Delete ${set.name}`}
					title="Delete"
					onClick={() => remove(set.name)}
				>
					<Icon name="close" />
				</button>
			)}
		</li>
	)

	return (
		<div class="picker-group" role="group" aria-labelledby="sets-heading">
			<h3 id="sets-heading">Sets</h3>
			<ul>
				{presets.map((set) => item(set, false))}
				{saved.map((set) => item(set, true))}
			</ul>
		</div>
	)
}
