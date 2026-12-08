import { useState } from "hono/jsx/dom"
import { saveMessages } from "./save-messages"
import type { Draft, SaveAnswer, SaveProgress, SaveStep } from "./types"
import { withoutKey } from "./without-key"

export function useSave(onSaved: (key: string, draft: Draft) => void) {
	const [answers, setAnswers] = useState<Record<string, SaveAnswer>>({})
	const [saving, setSaving] = useState<Record<string, SaveProgress>>({})

	const save = async (key: string, draft: Draft) => {
		const startedAt = Date.now()

		const progress = ({ step, ...detail }: SaveStep) =>
			setSaving((current) => ({ ...current, [key]: { ...current[key], ...detail, startedAt, step } }))

		progress({ step: "checking" })

		const answer = await saveMessages({ [key]: draft }, progress)

		setSaving((current) => withoutKey(current, key))
		setAnswers((current) => ({ ...current, [key]: answer }))

		if (answer.kind === "saved") onSaved(key, draft)
	}

	return { answers, saving, save, forget: (key: string) => setAnswers((current) => withoutKey(current, key)) }
}
