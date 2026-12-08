import { Icon } from "./icon"
import { localeProblems } from "./locale-problems"
import { localeRole } from "./locale-role"
import { MessageCell } from "./message-cell"
import { shownProblems } from "./shown-problems"
import type { Catalog, Draft, Entry } from "./types"

type Props = {
	entry: Entry
	index: number
	columns: string[]
	catalog: Catalog
	current: boolean
	draft: Draft | undefined
	onOpen: (key: string, locale?: string) => void
}

export function EntryRow({ entry, index, columns, catalog, current, draft, onOpen }: Props) {
	return (
		<tr class={current ? "entry current" : "entry"} aria-rowindex={index + 2}>
			<th scope="row" class="key-cell">
				<div class="cell">
					<button
						type="button"
						class="key"
						title={entry.description}
						aria-current={current ? "true" : undefined}
						onClick={() => onOpen(entry.key)}
					>
						{entry.key}
					</button>
					{draft !== undefined && <span class="edited">Edited</span>}
					{shownProblems(entry, catalog.locales, columns).length > 0 && (
						<span class="alert" role="img" aria-label="Check error" title="Check error">
							<Icon name="alert" />
						</span>
					)}
				</div>
			</th>
			{columns.map((locale) => (
				<MessageCell
					key={locale}
					entryKey={entry.key}
					locale={locale}
					text={draft?.[locale] ?? entry.messages[locale]}
					role={localeRole(catalog, locale)}
					stale={entry.stale.includes(locale)}
					problems={localeProblems(entry, locale, catalog.locales)}
					onOpen={onOpen}
				/>
			))}
		</tr>
	)
}
