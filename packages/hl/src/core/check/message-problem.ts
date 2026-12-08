import { MessageSyntaxError } from "../../message"
import { argumentList } from "./argument-list"

export function messageProblem(message: string, sourceMessage: string | undefined): string | undefined {
	const names = argumentList(message)

	if (names instanceof MessageSyntaxError) return `syntax error: ${names.message}`

	if (sourceMessage === undefined) return "not in the source locale"

	if (message.trim() === "" && sourceMessage.trim() !== "") return "empty"

	const sourceNames = argumentList(sourceMessage)

	if (sourceNames instanceof MessageSyntaxError || names === sourceNames) return undefined

	return `arguments [${names}] differ from the source [${sourceNames}]`
}
