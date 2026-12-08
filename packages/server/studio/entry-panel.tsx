import { draftProblems } from "./draft-problems"
import { LocaleMessage } from "./locale-message"
import { localeProblems } from "./locale-problems"
import { localeRole } from "./locale-role"
import { problemLocale } from "./problem-locale"
import { SaveBar } from "./save-bar"
import type { Catalog, Draft, Entry, SaveAnswer } from "./types"

type Props = {
	entry: Entry
	catalog: Catalog
	repo: string
	canEdit: boolean
	draft: Draft | undefined
	saved: SaveAnswer | undefined
	saving: boolean
	onDraft: (entry: Entry, locale: string, text: string) => void
	onSave: () => void
	onDiscard: () => void
	onClose: () => void
}

export function EntryPanel({ entry, catalog, repo, canEdit, draft, saved, saving, ...actions }: Props) {
	const live = draft === undefined ? {} : draftProblems(catalog, entry, draft)
	const keyIssues = entry.problems.filter((problem) => problemLocale(problem, catalog.locales) === undefined)

	const problems = (locale: string) => {
		if (draft === undefined || !catalog.human.includes(locale))
			return localeProblems(entry, locale, catalog.locales)

		return live[locale] === undefined ? [] : [live[locale]]
	}

	return (
		<section class="panel" aria-labelledby="panel-key">
			<header class="panel-head">
				<h2 id="panel-key" class="panel-key">
					{entry.key}
				</h2>
				<button type="button" onClick={actions.onClose}>
					Close
				</button>
			</header>
			<p class="description">{entry.description ?? "No description."}</p>
			{keyIssues.map(({ file, issue }) => (
				<p key={issue} class="problem">
					<code>{file}</code> {issue}
				</p>
			))}
			<div class="messages">
				{catalog.locales.map((locale) => (
					<LocaleMessage
						key={locale}
						locale={locale}
						role={localeRole(catalog, locale)}
						text={draft?.[locale] ?? entry.messages[locale]}
						missing={entry.missing.includes(locale)}
						stale={entry.stale.includes(locale)}
						problems={problems(locale)}
						canEdit={canEdit}
						saving={saving}
						onInput={(text) => actions.onDraft(entry, locale, text)}
					/>
				))}
			</div>
			{canEdit && (
				<SaveBar
					draft={draft}
					problems={live}
					saved={saved}
					saving={saving}
					repo={repo}
					onSave={actions.onSave}
					onDiscard={actions.onDiscard}
				/>
			)}
		</section>
	)
}
