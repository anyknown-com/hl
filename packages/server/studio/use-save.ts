import { useState } from "hono/jsx/dom"
import { saveMessages } from "./save-messages"
import type { Draft, SaveAnswer } from "./types"
import { withoutKey } from "./without-key"

export function useSave(onSaved: (key: string, draft: Draft) => void) {
	const [answers, setAnswers] = useState<Record<string, SaveAnswer>>({})
	const [saving, setSaving] = useState<string[]>([])

	const save = async (key: string, draft: Draft) => {
		setSaving((keys) => [...keys, key])

		const answer = await saveMessages({ [key]: draft })

		setSaving((keys) => keys.filter((other) => other !== key))
		setAnswers((current) => ({ ...current, [key]: answer }))

		if (answer.kind === "saved") onSaved(key, draft)
	}

	return { answers, saving, save, forget: (key: string) => setAnswers((current) => withoutKey(current, key)) }
}
