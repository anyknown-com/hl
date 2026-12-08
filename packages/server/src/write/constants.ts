export const MAX_KEYS = 50

export const MAX_MESSAGE_LENGTH = 2000

export const WRITES_PER_HOUR = 30

export const TRANSLATIONS_PER_DAY = 4000

export const SERVER_TRANSLATIONS_PER_DAY = 20_000

export const SERVER_USAGE_KEY = "server-usage"

export const HOUR_MS = 60 * 60 * 1000

export const BULK_TRANSLATION_OFF =
	"Translation is off on this server, so it cannot run a bulk translation. Run hl translate on the repository instead."

export const TRANSLATION_OFF =
	"Translation is off on this server. A change leaves the other locales of the changed keys stale, and gives a new key the human-written message there. Run hl translate on the repository to translate them."
