import type { Child } from "hono/jsx"

type Props = {
	legend: string
	options: { value: string; label: Child }[]
	chosen: string[]
	onChange: (chosen: string[]) => void
}

export function RunChoices({ legend, options, chosen, onChange }: Props) {
	const all = options.map(({ value }) => value)
	const full = chosen.length === all.length

	const toggle = (value: string) => (event: Event) =>
		onChange(
			(event.currentTarget as HTMLInputElement).checked
				? all.filter((other) => other === value || chosen.includes(other))
				: chosen.filter((other) => other !== value),
		)

	return (
		<fieldset class="run-choices">
			<legend>{legend}</legend>
			<button type="button" class="quiet choose-all" onClick={() => onChange(full ? [] : all)}>
				{full ? "Clear" : "Choose all"}
				<span class="sr"> {legend.toLowerCase()}</span>
			</button>
			<div class="choice-list">
				{options.map(({ value, label }) => (
					<label key={value} class="choice">
						<input type="checkbox" value={value} checked={chosen.includes(value)} onChange={toggle(value)} />
						{label}
					</label>
				))}
			</div>
		</fieldset>
	)
}
