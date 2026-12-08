import { MessageSyntaxError, argumentNames, parseMessage } from "../../message"

export function argumentList(message: string): string | MessageSyntaxError {
	try {
		return argumentNames(parseMessage(message)).toSorted().join(", ")
	} catch (error) {
		if (error instanceof MessageSyntaxError) return error

		throw error
	}
}
