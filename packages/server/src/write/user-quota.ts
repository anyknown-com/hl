import { HOUR_MS, TRANSLATIONS_PER_DAY, WRITES_PER_HOUR } from "./constants"
import type { Limited, Usage } from "./types"

const limited = (error: string): Limited => ({ status: "limited", error })

export class UserQuota {
	readonly #kv: SyncKvStorage
	readonly #key: string

	constructor(kv: SyncKvStorage, user: string) {
		this.#kv = kv
		this.#key = `usage:${user}`
	}

	startWrite(): Limited | undefined {
		const now = Date.now()
		const usage = this.#usage()
		const writes = usage.writes.filter((at) => at > now - HOUR_MS)

		if (writes.length >= WRITES_PER_HOUR) {
			const minutes = Math.ceil((writes[0] + HOUR_MS - now) / 60_000)

			return limited(`You made ${WRITES_PER_HOUR} writes in the last hour. Try again in ${minutes} minutes.`)
		}

		this.#kv.put(this.#key, { ...usage, writes: [...writes, now] })

		return undefined
	}

	reserve(translations: number): Limited | undefined {
		const left = TRANSLATIONS_PER_DAY - this.#usage().translations

		if (translations <= left) return undefined

		return limited(
			`This write needs ${translations} translations. You have ${left} of ${TRANSLATIONS_PER_DAY} left today (UTC).`,
		)
	}

	spend(translations: number): void {
		const usage = this.#usage()

		this.#kv.put(this.#key, { ...usage, translations: usage.translations + translations })
	}

	#usage(): Usage {
		const day = new Date().toISOString().slice(0, 10)
		const stored = this.#kv.get<Usage>(this.#key)

		return stored?.day === day ? stored : { writes: stored?.writes ?? [], day, translations: 0 }
	}
}
