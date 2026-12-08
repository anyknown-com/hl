import type { Messages } from "./i18n"

export function hashMessages(messages: Messages | undefined): string {
	const text = JSON.stringify(messages ?? {})
	let hash = 0x811c9dc5

	for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)

	return (hash >>> 0).toString(36)
}
