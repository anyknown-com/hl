import type { RateWindow } from "./types"

export const MAX_KEYS = 50

export const MAX_MESSAGE_LENGTH = 2000

export const WRITES_PER_HOUR = 30

export const PLANS_PER_WINDOW = 20

export const PLAN_WINDOW_MINUTES = 10

export const TRANSLATIONS_PER_DAY = 4000

export const SERVER_TRANSLATIONS_PER_DAY = 20_000

export const SERVER_USAGE_KEY = "server-usage"

export const HOUR_MS = 60 * 60 * 1000

export const WRITE_WINDOW: RateWindow = {
	field: "writes",
	limit: WRITES_PER_HOUR,
	ms: HOUR_MS,
	done: `You made ${WRITES_PER_HOUR} writes in the last hour.`,
}

export const PLAN_WINDOW: RateWindow = {
	field: "plans",
	limit: PLANS_PER_WINDOW,
	ms: PLAN_WINDOW_MINUTES * 60 * 1000,
	done: `You previewed or started ${PLANS_PER_WINDOW} bulk runs in the last ${PLAN_WINDOW_MINUTES} minutes.`,
}

export const BULK_TRANSLATION_OFF =
	"Translation is off on this server, so it cannot run a bulk translation. Run hl translate on the repository instead."

export const TRANSLATION_OFF =
	"Translation is off on this server. A change leaves the other locales of the changed keys stale, and gives a new key the human-written message there. Run hl translate on the repository to translate them."
