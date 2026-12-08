import { useCallback, useState } from "hono/jsx/dom"
import { ROW_REM } from "./constants"
import { EmptyGrid } from "./empty-grid"
import { EntryRow } from "./entry-row"
import { LocaleHeading } from "./locale-heading"
import { localeRole } from "./locale-role"
import { Spacer } from "./spacer"
import type { Catalog, Drafts, Entry, View } from "./types"
import { visibleRange } from "./visible-range"

type Props = {
	entries: Entry[]
	columns: string[]
	catalog: Catalog
	selected: string | undefined
	drafts: Drafts
	onOpen: (key: string, locale?: string) => void
	onClear: () => void
}

export function EntryTable({ entries, columns, catalog, selected, drafts, onOpen, onClear }: Props) {
	const [view, setView] = useState<View>({ top: 0, height: 0, row: ROW_REM * 16 })
	const [start, end] = visibleRange(view, entries.length)

	const measure = useCallback((element: HTMLDivElement | null) => {
		if (element === null) return

		const row = ROW_REM * parseFloat(getComputedStyle(document.documentElement).fontSize)

		const observer = new ResizeObserver(() =>
			setView((current) => ({ ...current, row, height: element.clientHeight })),
		)

		observer.observe(element)

		return () => observer.disconnect()
	}, [])

	const scroll = (event: Event) => {
		const top = (event.currentTarget as HTMLElement).scrollTop

		setView((current) => ({ ...current, top }))
	}

	return (
		<div class="table-scroll" ref={measure} onScroll={scroll} style={{ "--row": `${ROW_REM}rem` }}>
			<table
				class="entries"
				aria-label="Keys"
				aria-rowcount={entries.length + 1}
				style={{ "--columns": String(columns.length) }}
			>
				<colgroup>
					<col class="key-column" />
					{columns.map((locale) => (
						<col key={locale} />
					))}
				</colgroup>
				<thead>
					<tr aria-rowindex={1}>
						<th scope="col">Key</th>
						{columns.map((locale) => (
							<th key={locale} scope="col" class={localeRole(catalog, locale)}>
								<LocaleHeading locale={locale} role={localeRole(catalog, locale)} />
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{start > 0 && <Spacer height={start * view.row} span={columns.length + 1} />}
					{entries.slice(start, end).map((entry, offset) => (
						<EntryRow
							key={entry.key}
							entry={entry}
							index={start + offset}
							columns={columns}
							catalog={catalog}
							current={entry.key === selected}
							draft={drafts[entry.key]}
							onOpen={onOpen}
						/>
					))}
					{end < entries.length && (
						<Spacer height={(entries.length - end) * view.row} span={columns.length + 1} />
					)}
				</tbody>
			</table>
			{entries.length === 0 && <EmptyGrid catalogEmpty={catalog.entries.length === 0} onClear={onClear} />}
		</div>
	)
}
