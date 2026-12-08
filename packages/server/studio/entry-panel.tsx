import { draftProblems } from "./draft-problems"
import type { HistoryActions } from "./history"
import { KeyHistory } from "./history"
import { Icon } from "./icon"
import { LocaleMessage } from "./locale-message"
import { localeProblems } from "./locale-problems"
import { localeRole } from "./locale-role"
import { problemLocale } from "./problem-locale"
import { SaveBar } from "./save-bar"
import type { Catalog, Draft, Entry, SaveAnswer, SaveProgress } from "./types"

type Props = {
	entry: Entry
	catalog: Catalog
	locales: string[]
	repo: string
	canEdit: boolean
	translates: boolean
	draft: Draft | undefined
	saved: SaveAnswer | undefined
	saving: SaveProgress | undefined
	onDraft: (entry: Entry, locale: string, text: string) => void
	onSave: () => void
	onDiscard: () => void
	onClose: () => void
	keyHistory: { open: boolean; onToggle: () => void; actions: HistoryActions }
}

export function EntryPanel({
	entry,
	catalog,
	locales,
	repo,
	canEdit,
	translates,
	draft,
	saved,
	saving,
	keyHistory,
	...actions
}: Props) {
	const live = draft === undefined ? {} : draftProblems(catalog, entry, draft)
	const keyIssues = entry.problems.filter((problem) => problemLocale(problem, catalog.locales) === undefined)
	const visible = (locale: string) => locales.includes(locale) || live[locale] !== undefined
	const others = catalog.locales.filter((locale) => locale !== catalog.source && visible(locale))

	const problems = (locale: string) => {
		if (draft === undefined || !catalog.human.includes(locale))
			return localeProblems(entry, locale, catalog.locales)

		return live[locale] === undefined ? [] : [live[locale]]
	}

	const message = (locale: string) => (
		<LocaleMessage
			key={locale}
			locale={locale}
			role={localeRole(catalog, locale)}
			text={draft?.[locale] ?? entry.messages[locale]}
			missing={entry.missing.includes(locale)}
			stale={entry.stale.includes(locale)}
			problems={problems(locale)}
			canEdit={canEdit}
			translates={translates}
			saving={saving !== undefined}
			onInput={(text) => actions.onDraft(entry, locale, text)}
		/>
	)

	return (
		<section class="panel" aria-labelledby="panel-key">
			<header class="panel-head">
				<h2 id="panel-key" class="panel-key">
					{entry.key}
				</h2>
				<button
					type="button"
					class="icon-button"
					aria-label="Close"
					title="Close (Esc)"
					aria-keyshortcuts="Escape"
					onClick={actions.onClose}
				>
					<Icon name="close" />
				</button>
			</header>
			<div class="panel-body">
				<p class="description">{entry.description ?? "No description."}</p>
				{keyIssues.map(({ file, issue }) => (
					<p key={issue} class="problem">
						<Icon name="alert" />
						<span>
							<code>{file}</code> {issue}
						</span>
					</p>
				))}
				<div class="messages">
					{visible(catalog.source) && message(catalog.source)}
					{others.length > 0 && <h3 class="messages-heading">Translations</h3>}
					{others.map(message)}
				</div>
				<KeyHistory entryKey={entry.key} catalog={catalog} locales={locales} {...keyHistory} />
			</div>
			{canEdit && (
				<SaveBar
					draft={draft}
					problems={live}
					saved={saved}
					saving={saving}
					repo={repo}
					translates={translates}
					onSave={actions.onSave}
					onDiscard={actions.onDiscard}
				/>
			)}
		</section>
	)
}
