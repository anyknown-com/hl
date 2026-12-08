import { localeName } from "../locale-name"
import type { Catalog } from "../types"
import { EditRow } from "./edit-row"
import { orderedLocales } from "./ordered-locales"
import type { HistoryActions, KeyChange } from "./types"

type Props = { change: KeyChange; catalog: Catalog; showKey: boolean; actions: HistoryActions }

export function KeyChangeItem({ change, catalog, showKey, actions }: Props) {
	const { key, description, messages } = change
	const exists = actions.hasKey(key)

	const name = exists ? (
		<button type="button" class="change-key" onClick={() => actions.onOpen(key)}>
			{key}
		</button>
	) : (
		<span class="change-key gone" title="No longer in the catalog">
			{key}
		</span>
	)

	return (
		<li class="key-change">
			{showKey && name}
			{description !== undefined && <EditRow label="Description" edit={description} />}
			{orderedLocales(messages, catalog.locales).map((locale) => (
				<EditRow
					key={locale}
					label={
						<>
							{localeName(locale)} <span class="code">{locale}</span>
						</>
					}
					edit={messages[locale]}
					use={{
						label: `for ${key} in ${localeName(locale)}`,
						allowed: (text) => actions.canUse(key, locale, text),
						apply: (text) => actions.onUse(key, locale, text),
					}}
				/>
			))}
		</li>
	)
}
