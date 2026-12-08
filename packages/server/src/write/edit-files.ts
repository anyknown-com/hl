import { removeMessages, setMessages } from "@anyknown/hl/core"
import type { Config, EditOutput, Files } from "@anyknown/hl/core"
import type { Change } from "./types"

export function editFiles(config: Config, files: Files, change: Change): EditOutput {
	const input = { config, files }

	const edit =
		change.kind === "set" ? setMessages(input, change.messages) : removeMessages(input, change.keys)

	return { ...edit, files: new Map([...edit.files].filter(([path, text]) => files.get(path) !== text)) }
}
