import { ARGUMENT_HEAD, CHOICE_END, QUOTED, SELECT_HEAD, SELECTOR } from "./constants"
import type { Part } from "./types"

type Frame = { branch: boolean; plural: boolean }

export function messageParts(message: string): Part[] {
	const parts: Part[] = []
	const frames: Frame[] = []
	let position = 0

	const push = (kind: Part["kind"], text: string) => {
		const last = parts.at(-1)

		if (kind === "text" && last?.kind === "text") last.text += text
		else parts.push({ kind, text, at: position })

		position += text.length
	}

	const match = (pattern: RegExp) => {
		pattern.lastIndex = position

		return pattern.exec(message)?.[0]
	}

	const readChoice = () => {
		const end = match(CHOICE_END)
		const selector = end === undefined ? match(SELECTOR) : undefined

		if (end !== undefined) frames.pop()
		if (selector !== undefined) frames.push({ branch: true, plural: frames.at(-1)!.plural })

		push(
			end === undefined && selector === undefined ? "text" : "syntax",
			end ?? selector ?? message.slice(position),
		)
	}

	const readArgument = () => {
		const head = match(ARGUMENT_HEAD)

		if (head === undefined) return push("text", "{")
		if (head.endsWith("}")) return push("argument", head)

		frames.push({ branch: false, plural: !SELECT_HEAD.test(head) })
		push("syntax", head)
	}

	const readText = () => {
		const char = message[position]
		const frame = frames.at(-1)

		if (char === "{") return readArgument()
		if (char === "#" && frame?.plural === true) return push("argument", char)

		if (char === "}" && frame?.branch === true) {
			frames.pop()

			return push("syntax", char)
		}

		push("text", (char === "'" && match(QUOTED)) || char)
	}

	while (position < message.length) {
		if (frames.at(-1)?.branch === false) readChoice()
		else readText()
	}

	return parts
}
