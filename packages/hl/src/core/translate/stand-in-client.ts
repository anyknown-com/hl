import { edgeSpaceProblem } from "../check/edge-space-problem"
import { messageProblem } from "../check/message-problem"
import { NO_USAGE } from "./constants"
import type { Batch, BatchMessage, ModelClient } from "./types"

const standIn = ({ sourceLocale, targetLocale }: Batch, { key, versions }: BatchMessage) => {
	const source = versions[sourceLocale]!

	const passes = (message: string | undefined): message is string =>
		message !== undefined &&
		(messageProblem(message, source) ?? edgeSpaceProblem(message, targetLocale, versions)) === undefined

	return { key, message: Object.values(versions).find(passes) ?? source }
}

export const standInClient: ModelClient = async (batches) =>
	batches.map((batch) => ({
		translation: { messages: batch.messages.map((message) => standIn(batch, message)) },
		usage: NO_USAGE,
	}))
