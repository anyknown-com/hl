import { useMemo, useState } from "hono/jsx/dom"
import { localeName } from "../locale-name"
import { namespaceCounts } from "../namespace-counts"
import type { Catalog, Filter } from "../types"
import { modalRef } from "./modal-ref"
import { previewRun } from "./preview-run"
import { RunChoices } from "./run-choices"
import { runDefaults } from "./run-defaults"
import { RunState } from "./run-state"
import { startRun } from "./start-run"
import { translatedLocales } from "./translated-locales"
import type { Job, RunStage } from "./types"

type Props = { catalog: Catalog; filter: Filter; onClose: () => void; onStarted: (job: Job) => void }

export function RunDialog({ catalog, filter, onClose, onStarted }: Props) {
	const counts = useMemo(() => namespaceCounts(catalog.entries), [catalog.entries])
	const namespaces = counts.map(([namespace]) => namespace)
	const [choice, setChoice] = useState(() => runDefaults(catalog, filter, namespaces))
	const [stage, setStage] = useState<RunStage>({ kind: "choosing" })
	const busy = stage.kind === "waiting"

	const request = () => ({
		locales: choice.locales,
		namespaces: choice.namespaces.length === namespaces.length ? [] : choice.namespaces,
	})

	const change = (next: Partial<typeof choice>) => {
		setChoice({ ...choice, ...next })
		setStage({ kind: "choosing" })
	}

	const submit = async () => {
		if (choice.locales.length === 0 || choice.namespaces.length === 0)
			return setStage({ kind: "refused", error: "Choose at least one language and one namespace." })

		const confirmed = stage.kind === "preview" ? stage.preview : undefined

		setStage({ kind: "waiting", preview: confirmed })

		if (confirmed === undefined) {
			const answer = await previewRun(request())

			return setStage(answer.kind === "preview" ? { kind: "preview", preview: answer.preview } : answer)
		}

		const answer = await startRun(request())

		if (answer.kind === "started") onStarted(answer.job)
		else setStage(answer)
	}

	const locales = translatedLocales(catalog).map((locale) => ({
		value: locale,
		label: (
			<>
				<span class="language">{localeName(locale)}</span> <span class="code">{locale}</span>
			</>
		),
	}))

	const groups = counts.map(([namespace, count]) => ({
		value: namespace,
		label: (
			<>
				<span class="language mono">{namespace}</span> <span class="code">{count.toLocaleString("en")}</span>
			</>
		),
	}))

	const ready = stage.kind === "preview" && stage.preview.messages > 0

	return (
		<dialog
			class="run-dialog"
			ref={modalRef}
			aria-labelledby="run-title"
			onClose={onClose}
			onKeyDown={(event: KeyboardEvent) => event.key === "Escape" && event.stopPropagation()}
		>
			<div class="run-form">
				<header class="run-head">
					<h2 id="run-title">Translate missing and stale messages</h2>
					<p>
						Claude translates them into the languages you choose. The server then commits them once, as you.
					</p>
				</header>
				<div class="run-body">
					<RunChoices
						legend="Languages"
						options={locales}
						chosen={choice.locales}
						onChange={(chosen) => change({ locales: chosen })}
					/>
					<RunChoices
						legend="Namespaces"
						options={groups}
						chosen={choice.namespaces}
						onChange={(chosen) => change({ namespaces: chosen })}
					/>
				</div>
				<RunState stage={stage} onNavigate={onStarted} />
				<footer class="run-foot">
					<button
						type="button"
						class="quiet"
						onClick={(event: Event) => (event.currentTarget as HTMLElement).closest("dialog")?.close()}
					>
						Cancel
					</button>
					<button type="button" class="primary" disabled={busy} onClick={submit}>
						{ready || (busy && stage.preview !== undefined) ? "Start translating" : "Preview"}
					</button>
				</footer>
			</div>
		</dialog>
	)
}
