import { flushSync, useMemo, useState } from "hono/jsx/dom"
import { applySaved } from "./apply-saved"
import { HISTORY_PATH, KEYS_PATH, LOGIN_PATH } from "./constants"
import { editorId } from "./editor-id"
import { EntryPanel } from "./entry-panel"
import { EntryTable } from "./entry-table"
import { FilterBar } from "./filter-bar"
import { filterUrl } from "./filter-url"
import { HistoryView, historyActions } from "./history"
import { JOBS_PATH, jobPath, JobsView, RunDialog } from "./jobs"
import { logOut } from "./log-out"
import { matchesFilter } from "./matches-filter"
import { Notice } from "./notice"
import { openFilter } from "./open-filter"
import { popstateRef } from "./popstate-ref"
import { revealRow } from "./reveal-row"
import { Sidebar } from "./sidebar"
import { startFilter } from "./start-filter"
import { stepKey } from "./step-key"
import { studioKeys } from "./studio-keys"
import { TopBar } from "./top-bar"
import type { Boot, Catalog, Draft, Drafts, Entry, Filter, StudioView } from "./types"
import { keydownRef } from "./keydown-ref"
import { useSave } from "./use-save"
import { viewOf } from "./view-of"
import { withDraft } from "./with-draft"
import { withoutKey } from "./without-key"

export function Studio({ boot, catalog }: { boot: Boot; catalog: Catalog }) {
	const [entries, setEntries] = useState(catalog.entries)
	const [view, setView] = useState<StudioView>(() => viewOf(location.pathname))
	const [filter, setFilter] = useState(() => startFilter(view, catalog))
	const [historyOpen, setHistoryOpen] = useState(false)
	const [selected, setSelected] = useState<string>()
	const [opened, setOpened] = useState(false)
	const [drafts, setDrafts] = useState<Drafts>({})
	const [loggedOut, setLoggedOut] = useState(false)
	const [path, setPath] = useState(location.pathname)
	const [running, setRunning] = useState(false)
	const canEdit = boot.access === "write"
	const canRun = canEdit && boot.translates
	const locales = filter.locales ?? catalog.locales

	const shown = useMemo(
		() => entries.filter(matchesFilter(filter, catalog.locales)),
		[entries, filter, catalog.locales],
	)

	const entry = opened ? entries.find(({ key }) => key === selected) : undefined
	const byKey = useMemo(() => new Map(entries.map((item) => [item.key, item])), [entries])

	const { answers, saving, save, forget } = useSave((key: string, draft: Draft) => {
		setEntries((current) => applySaved(current, key, draft, catalog.locales))
		setDrafts((current) => withoutKey(current, key))
	})

	const go = (next: StudioView, to = next === "jobs" ? JOBS_PATH : undefined) => {
		const at = to ?? (next === "history" ? HISTORY_PATH : filterUrl(filter, KEYS_PATH))

		history.pushState(null, "", at)
		setPath(new URL(at, location.href).pathname)
		setView(next)
	}

	const changeFilter = (next: Filter) => {
		if (view !== "keys") go("keys")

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
		studioKeys(event, {
			move: view === "keys" ? move : () => undefined,
			close,
			open: () => selected !== undefined && open(selected),
		}),
	)

	const returned = popstateRef(() => {
		const next = viewOf(location.pathname)

		setPath(location.pathname)
		setView(next)

		if (next === "keys") setFilter(openFilter(catalog))
	})

	const draft = (target: Entry, locale: string, text: string) => {
		setDrafts((current) => withDraft(current, target, locale, text))
		forget(target.key)
	}

	const actions = historyActions({
		catalog,
		byKey,
		drafts,
		canEdit,
		onDraft: draft,
		onOpen: open,
	})

	const workspace = ["workspace", view !== "keys" && `${view}-mode`, entry !== undefined && "with-panel"]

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
				view={view}
				onFilter={changeFilter}
				onView={go}
				onLogOut={() => logOut().then(() => setLoggedOut(true))}
			/>
			<div class={workspace.filter(Boolean).join(" ")} ref={returned}>
				{view === "history" && <HistoryView catalog={catalog} locales={locales} actions={actions} />}
				{view === "jobs" && (
					<JobsView
						path={path}
						canEdit={canEdit}
						canRun={canRun}
						onNavigate={(to) => go("jobs", to)}
						onRun={() => setRunning(true)}
					/>
				)}
				<Sidebar
					catalog={catalog}
					entries={entries}
					filter={filter}
					onFilter={changeFilter}
					onRun={canRun ? () => setRunning(true) : undefined}
				/>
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
							canEdit={canEdit}
							translates={boot.translates}
							draft={drafts[entry.key]}
							saved={answers[entry.key]}
							saving={saving[entry.key]}
							onDraft={draft}
							onSave={() => save(entry.key, drafts[entry.key])}
							onDiscard={() => setDrafts((current) => withoutKey(current, entry.key))}
							onClose={close}
							keyHistory={{
								open: historyOpen,
								onToggle: () => setHistoryOpen((wasOpen) => !wasOpen),
								actions,
							}}
						/>
					</div>
				)}
			</div>
			{running && (
				<RunDialog
					catalog={catalog}
					filter={filter}
					onClose={() => setRunning(false)}
					onStarted={(job) => {
						setRunning(false)
						go("jobs", jobPath(job.id))
					}}
				/>
			)}
		</div>
	)
}
