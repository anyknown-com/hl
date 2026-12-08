import { SaveAnswerText } from "./save-answer-text"
import type { SaveAnswer } from "./types"

type Props = {
	blocked: boolean
	edited: boolean
	saved: SaveAnswer | undefined
	saving: boolean
	repo: string
}

export function SaveStatus({ blocked, edited, saved, saving, repo }: Props) {
	if (saving) return <p>Saving and translating…</p>
	if (blocked) return <p class="problem">Fix the marked messages before saving.</p>
	if (saved !== undefined) return <SaveAnswerText answer={saved} repo={repo} />

	return edited ? <p>Unsaved changes. Saving writes one commit and translates the other locales.</p> : null
}
