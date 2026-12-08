import { useState } from "hono/jsx/dom"
import { plural } from "../plural"
import type { Catalog } from "../types"
import { CommitMeta } from "./commit-meta"
import { KEYS_SHOWN } from "./constants"
import { KeyChangeItem } from "./key-change-item"
import type { HistoryActions, HistoryEntry } from "./types"

type Props = { entry: HistoryEntry; catalog: Catalog; showKeys: boolean; actions: HistoryActions }

export function HistoryItem({ entry, catalog, showKeys, actions }: Props) {
	const [all, setAll] = useState(false)
	const { changes, tooLarge } = entry
	const shown = all ? changes : changes.slice(0, KEYS_SHOWN)

	return (
		<li class="change">
			<p class="change-message">{entry.message.split("\n", 1)[0]}</p>
			<CommitMeta entry={entry} onAuthor={actions.onAuthor} />
			{tooLarge === true && (
				<p class="no-edits">
					This commit changed too many catalog files to compare here. Open the commit to see it.
				</p>
			)}
			{tooLarge !== true && changes.length === 0 && (
				<p class="no-edits">No message changes: this commit changed other catalog files.</p>
			)}
			{changes.length > 0 && (
				<ul class="key-changes">
					{shown.map((change) => (
						<KeyChangeItem
							key={change.key}
							change={change}
							catalog={catalog}
							showKey={showKeys}
							actions={actions}
						/>
					))}
				</ul>
			)}
			{shown.length < changes.length && (
				<button type="button" class="more-keys" onClick={() => setAll(true)}>
					Show {plural(changes.length - shown.length, "more key")}
				</button>
			)}
		</li>
	)
}
