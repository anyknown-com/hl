import { SaveAnswerText } from "./save-answer-text"
import { SaveSteps } from "./save-steps"
import type { SaveAnswer, SaveProgress } from "./types"

type Props = {
	blocked: boolean
	edited: boolean
	saved: SaveAnswer | undefined
	saving: SaveProgress | undefined
	repo: string
	translates: boolean
}

export function SaveStatus({ blocked, edited, saved, saving, repo, translates }: Props) {
	if (saving !== undefined) return <SaveSteps progress={saving} translates={translates} />
	if (blocked) return <p class="problem">Fix the marked messages before saving.</p>
	if (saved !== undefined) return <SaveAnswerText answer={saved} repo={repo} />
	if (!edited) return null

	return translates ? (
		<p>Unsaved. Saving writes one commit and translates the other languages.</p>
	) : (
		<p>Unsaved. Saving writes one commit. Translation is off, so the other languages become stale.</p>
	)
}
