import { flushSync, useMemo, useState } from "hono/jsx/dom"
import { entryMatches } from "../src/catalog/entry-matches"
import { applySaved } from "./apply-saved"
import { LOGIN_PATH } from "./constants"
import { editorId } from "./editor-id"
import { EntryPanel } from "./entry-panel"
import { EntryTable } from "./entry-table"
import { FilterBar } from "./filter-bar"
import { filterUrl } from "./filter-url"
import { logOut } from "./log-out"
import { Notice } from "./notice"
import { readFilter } from "./read-filter"
import { StudioHeader } from "./studio-header"
import { tableColumns } from "./table-columns"
import type { Boot, Catalog, Draft, Drafts, Entry, Filter } from "./types"
import { useSave } from "./use-save"
import { withDraft } from "./with-draft"
import { withoutKey } from "./without-key"

export function Studio({ boot, catalog }: { boot: Boot; catalog: Catalog }) {
	const [entries, setEntries] = useState(catalog.entries)
	const [filter, setFilter] = useState(() => readFilter(location.search, catalog.locales))
	const [selected, setSelected] = useState<string>()
	const [drafts, setDrafts] = useState<Drafts>({})
	const [loggedOut, setLoggedOut] = useState(false)
	const shown = useMemo(() => entries.filter((entry) => entryMatches(entry, filter)), [entries, filter])
	const entry = entries.find(({ key }) => key === selected)

	const { answers, saving, save, forget } = useSave((key: string, draft: Draft) => {
		setEntries((current) => applySaved(current, key, draft, catalog.locales))
		setDrafts((current) => withoutKey(current, key))
	})

	const changeFilter = (next: Filter) => {
		setFilter(next)
		history.replaceState(null, "", filterUrl(next))
	}

	const open = (key: string, locale?: string) => {
		flushSync(() => setSelected(key))

		if (locale !== undefined) document.getElementById(editorId(locale))?.focus()
	}

	const draft = (target: Entry, locale: string, text: string) => {
		setDrafts((current) => withDraft(current, target, locale, text))
		forget(target.key)
	}

	if (loggedOut)
		return (
			<Notice title="You are logged out">
				<p>
					<a href={LOGIN_PATH}>Log in again</a>
				</p>
			</Notice>
		)

	return (
		<div class="studio">
			<StudioHeader
				boot={boot}
				commit={catalog.commit}
				onLogOut={() => logOut().then(() => setLoggedOut(true))}
			/>
			<FilterBar
				filter={filter}
				locales={catalog.locales}
				shown={shown.length}
				total={entries.length}
				onFilter={changeFilter}
			/>
			<main class={entry === undefined ? "workspace" : "workspace with-panel"}>
				<EntryTable
					key={filterUrl(filter)}
					entries={shown}
					columns={tableColumns(catalog, filter)}
					catalog={catalog}
					selected={selected}
					drafts={drafts}
					onOpen={open}
					onClear={() => changeFilter({})}
				/>
				{entry !== undefined && (
					<EntryPanel
						key={entry.key}
						entry={entry}
						catalog={catalog}
						repo={boot.repo}
						canEdit={boot.access === "write"}
						draft={drafts[entry.key]}
						saved={answers[entry.key]}
						saving={saving.includes(entry.key)}
						onDraft={draft}
						onSave={() => save(entry.key, drafts[entry.key])}
						onDiscard={() => setDrafts((current) => withoutKey(current, entry.key))}
						onClose={() => setSelected(undefined)}
					/>
				)}
			</main>
		</div>
	)
}
