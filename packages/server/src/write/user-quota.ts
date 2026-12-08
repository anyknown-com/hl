import {
	PLAN_WINDOW,
	SERVER_TRANSLATIONS_PER_DAY,
	SERVER_USAGE_KEY,
	TRANSLATIONS_PER_DAY,
	WRITE_WINDOW,
} from "./constants"
import type { DailyTranslations, Limited, RateWindow, Usage } from "./types"

const limited = (error: string): Limited => ({ status: "limited", error })

const today = () => new Date().toISOString().slice(0, 10)

export class UserQuota {
	readonly #kv: SyncKvStorage
	readonly #key: string

	constructor(kv: SyncKvStorage, user: number) {
		this.#kv = kv
		this.#key = `usage:${user}`
	}

	startWrite(): Limited | undefined {
		return this.#startIn(WRITE_WINDOW)
	}

	startPlan(): Limited | undefined {
		return this.#startIn(PLAN_WINDOW)
	}

	reserve(translations: number): Limited | undefined {
		const left = TRANSLATIONS_PER_DAY - this.#usage().translations
		const serverLeft = SERVER_TRANSLATIONS_PER_DAY - this.#serverUsage().translations
		const needs = `This write needs ${translations} translations.`
		const resets = "The count resets at 00:00 UTC."

		if (translations > left) {
			return limited(
				`${needs} Only ${left} of your ${TRANSLATIONS_PER_DAY} daily translations are left. ${resets}`,
			)
		}

		if (translations > serverLeft) {
			return limited(
				`${needs} Only ${serverLeft} of the ${SERVER_TRANSLATIONS_PER_DAY} daily translations for all users are left. ${resets}`,
			)
		}

		return undefined
	}

	left(): number {
		return Math.min(
			TRANSLATIONS_PER_DAY - this.#usage().translations,
			SERVER_TRANSLATIONS_PER_DAY - this.#serverUsage().translations,
		)
	}

	refund(translations: number): void {
		this.spend(-translations)
	}

	spend(translations: number): void {
		const usage = this.#usage()
		const server = this.#serverUsage()

		this.#kv.put(this.#key, { ...usage, translations: usage.translations + translations })
		this.#kv.put(SERVER_USAGE_KEY, { ...server, translations: server.translations + translations })
	}

	#startIn({ field, limit, ms, done }: RateWindow): Limited | undefined {
		const now = Date.now()
		const usage = this.#usage()
		const recent = usage[field].filter((at) => at > now - ms)

		if (recent.length >= limit) {
			const minutes = Math.ceil((recent[0] + ms - now) / 60_000)

			return limited(`${done} Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`)
		}

		this.#kv.put(this.#key, { ...usage, [field]: [...recent, now] })

		return undefined
	}

	#usage(): Usage {
		const day = today()
		const stored = this.#kv.get<Usage>(this.#key)

		return stored?.day === day
			? stored
			: { writes: stored?.writes ?? [], plans: stored?.plans ?? [], day, translations: 0 }
	}

	#serverUsage(): DailyTranslations {
		const day = today()
		const stored = this.#kv.get<DailyTranslations>(SERVER_USAGE_KEY)

		return stored?.day === day ? stored : { day, translations: 0 }
	}
}
