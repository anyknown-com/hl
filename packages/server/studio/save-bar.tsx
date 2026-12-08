import { useState } from "hono/jsx/dom"
import { MODIFIER } from "./constants"
import { editorId } from "./editor-id"
import { SaveStatus } from "./save-status"
import type { Draft, SaveAnswer } from "./types"
import { keydownRef } from "./keydown-ref"

type Props = {
	draft: Draft | undefined
	problems: Record<string, string>
	saved: SaveAnswer | undefined
	saving: boolean
	repo: string
	translates: boolean
	onSave: () => void
	onDiscard: () => void
}

export function SaveBar({ draft, problems, saved, saving, repo, translates, onSave, onDiscard }: Props) {
	const [tried, setTried] = useState(false)
	const invalid = Object.keys(problems)

	const save = () => {
		setTried(true)

		if (invalid.length === 0) onSave()
		else document.getElementById(editorId(invalid[0]))?.focus()
	}

	const keys = keydownRef((event) => {
		if (!(event.metaKey || event.ctrlKey) || event.key !== "s") return

		event.preventDefault()

		if (draft !== undefined && !saving) save()
	})

	return (
		<div class="save-bar" ref={keys}>
			<div class="save-status" role="status">
				<SaveStatus
					blocked={tried && invalid.length > 0}
					edited={draft !== undefined}
					saved={saved}
					saving={saving}
					repo={repo}
					translates={translates}
				/>
			</div>
			{draft !== undefined && (
				<div class="actions">
					<button type="button" class="quiet" disabled={saving} onClick={onDiscard}>
						Discard
					</button>
					<button
						type="button"
						class="primary"
						disabled={saving}
						aria-keyshortcuts="Meta+S Control+S"
						onClick={save}
					>
						Save <kbd aria-hidden="true">{MODIFIER}S</kbd>
					</button>
				</div>
			)}
		</div>
	)
}
