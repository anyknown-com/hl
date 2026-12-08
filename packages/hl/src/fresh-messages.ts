import type { Messages } from "./i18n"

export function freshMessages(
	messages: Messages,
	remoteSource: Messages | undefined,
	bundledSource: Messages | undefined,
	sameBundle: boolean,
): Messages {
	if (!bundledSource) return messages

	const sourceChanged = (key: string) =>
		Object.hasOwn(bundledSource, key) &&
		(remoteSource && Object.hasOwn(remoteSource, key)
			? remoteSource[key] !== bundledSource[key]
			: !sameBundle)

	const kept = Object.entries(messages).filter(([key]) => !sourceChanged(key))

	return kept.length === Object.keys(messages).length ? messages : Object.fromEntries(kept)
}
