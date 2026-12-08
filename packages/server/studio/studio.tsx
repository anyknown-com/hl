import { flushSync, useMemo, useState } from "hono/jsx/dom"
import { applySaved } from "./apply-saved"
import { LOGIN_PATH } from "./constants"
import { editorId } from "./editor-id"
import { EntryPanel } from "./entry-panel"
import { EntryTable } from "./entry-table"
import { FilterBar } from "./filter-bar"
import { filterUrl } from "./filter-url"
import { logOut } from "./log-out"
import { matchesFilter } from "./matches-filter"
import { Notice } from "./notice"
import { openFilter } from "./open-filter"
import { revealRow } from "./reveal-row"
import { Sidebar } from "./sidebar"
import { stepKey } from "./step-key"
import { studioKeys } from "./studio-keys"
import { TopBar } from "./top-bar"
import type { Boot, Catalog, Draft, Drafts, Entry, Filter } from "./types"
import { keydownRef } from "./keydown-ref"
import { useSave } from "./use-save"
import { withDraft } from "./with-draft"
import { withoutKey } from "./without-key"

export function Studio({ boot, catalog }: { boot: Boot; catalog: Catalog }) {
	const [entries, setEntries] = useState(catalog.entries)
	const [filter, setFilter] = useState(() => openFilter(catalog))
	const [selected, setSelected] = useState<string>()
	const [opened, setOpened] = useState(false)
	const [drafts, setDrafts] = useState<Drafts>({})
	const [loggedOut, setLoggedOut] = useState(false)
	const locales = filter.locales ?? catalog.locales

	const shown = useMemo(
		() => entries.filter(matchesFilter(filter, catalog.locales)),
		[entries, filter, catalog.locales],
	)

	const entry = opened ? entries.find(({ key }) => key === selected) : undefined

	const { answers, saving, save, forget } = useSave((key: string, draft: Draft) => {
		setEntries((current) => applySaved(current, key, draft, catalog.locales))
		setDrafts((current) => withoutKey(current, key))
	})

	const changeFilter = (next: Filter) => {
		setFilter(next)
		history.replaceState(null, "", filterUrl(next))
		revealRow(0, false)
	}

	const open = (key: string, locale?: string) => {
		flushSync(() => {
			setSelected(key)
			setOpened(true)
		})

		if (locale !== undefined) document.getElementById(editorId(locale))?.focus()
	}

	const move = (step: number, focus: boolean) => {
		if (shown.length === 0) return

		const index = stepKey(shown, selected, step)

		flushSync(() => setSelected(shown[index].key))
		revealRow(index, focus)
	}

	const close = () => {
		if (!opened) return

		flushSync(() => setOpened(false))
		document.querySelector<HTMLElement>(".entry.current .key")?.focus()
	}

	const keys = keydownRef((event) =>
		studioKeys(event, { move, close, open: () => selected !== undefined && open(selected) }),
	)

	const draft = (target: Entry, locale: string, text: string) => {
		setDrafts((current) => withDraft(current, target, locale, text))
		forget(target.key)
	}

	if (loggedOut)
		return (
			<Notice title="You are logged out" detail="Your session ended in this tab.">
				<a class="button" href={LOGIN_PATH}>
					Log in again
				</a>
			</Notice>
		)

	return (
		<div class="studio" ref={keys}>
			<TopBar
				boot={boot}
				commit={catalog.commit}
				filter={filter}
				onFilter={changeFilter}
				onLogOut={() => logOut().then(() => setLoggedOut(true))}
			/>
			<div class={entry === undefined ? "workspace" : "workspace with-panel"}>
				<Sidebar catalog={catalog} entries={entries} filter={filter} onFilter={changeFilter} />
				<main class="grid-pane" id="keys">
					<FilterBar
						catalog={catalog}
						filter={filter}
						shown={shown.length}
						total={entries.length}
						onFilter={changeFilter}
					/>
					<EntryTable
						entries={shown}
						columns={locales}
						catalog={catalog}
						selected={selected}
						drafts={drafts}
						onOpen={open}
						onClear={() => changeFilter({ locales: filter.locales })}
					/>
				</main>
				{entry !== undefined && (
					<div class="panel-dock">
						<EntryPanel
							key={entry.key}
							entry={entry}
							catalog={catalog}
							locales={locales}
							repo={boot.repo}
							canEdit={boot.access === "write"}
							draft={drafts[entry.key]}
							saved={answers[entry.key]}
							saving={saving.includes(entry.key)}
							onDraft={draft}
							onSave={() => save(entry.key, drafts[entry.key])}
							onDiscard={() => setDrafts((current) => withoutKey(current, entry.key))}
							onClose={close}
						/>
					</div>
				)}
			</div>
		</div>
	)
}
