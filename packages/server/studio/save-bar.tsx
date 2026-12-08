import { useState } from "hono/jsx/dom"
import { editorId } from "./editor-id"
import { SaveStatus } from "./save-status"
import type { Draft, SaveAnswer } from "./types"

type Props = {
	draft: Draft | undefined
	problems: Record<string, string>
	saved: SaveAnswer | undefined
	saving: boolean
	repo: string
	onSave: () => void
	onDiscard: () => void
}

export function SaveBar({ draft, problems, saved, saving, repo, onSave, onDiscard }: Props) {
	const [tried, setTried] = useState(false)
	const invalid = Object.keys(problems)

	const save = () => {
		setTried(true)

		if (invalid.length === 0) onSave()
		else document.getElementById(editorId(invalid[0]))?.focus()
	}

	return (
		<div class="save-bar">
			<div class="save-status" role="status">
				<SaveStatus
					blocked={tried && invalid.length > 0}
					edited={draft !== undefined}
					saved={saved}
					saving={saving}
					repo={repo}
				/>
			</div>
			{draft !== undefined && (
				<div class="actions">
					<button type="button" class="primary" disabled={saving} onClick={save}>
						Save
					</button>
					<button type="button" disabled={saving} onClick={onDiscard}>
						Discard changes
					</button>
				</div>
			)}
		</div>
	)
}
