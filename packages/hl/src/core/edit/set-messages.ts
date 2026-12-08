import { readCatalog } from "../project/read-catalog"
import { splitKey } from "../project/split-key"
import { namespaceFile } from "../translate/namespace-file"
import type { EditOutput, ProjectInput } from "../types"
import { setProblem } from "./set-problem"

export function setMessages(
	{ config, files }: ProjectInput,
	messages: Record<string, Record<string, string>>,
): EditOutput {
	const catalog = readCatalog(config, files)

	const writes = Object.entries(messages).flatMap(([fullKey, versions]) =>
		Object.entries(versions).map(([locale, message]) => ({ fullKey, locale, message })),
	)

	const problems = writes.flatMap(({ fullKey, locale }) => setProblem(config, locale, fullKey) ?? [])

	if (problems.length > 0) return { files: new Map(), problems }

	for (const { fullKey, locale, message } of writes) catalog.messages.get(locale)!.set(fullKey, message)

	const namespaceFiles = writes.map(({ fullKey, locale }) =>
		namespaceFile({ config, catalog }, locale, splitKey(fullKey)[0]),
	)

	return { files: new Map(namespaceFiles), problems }
}
