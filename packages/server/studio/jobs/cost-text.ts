import { money } from "./money"
import type { Job } from "./types"

export function costText({ status, cost, estimate }: Job): string {
	if (estimate === undefined) return money(cost)

	return status === "running" && cost === 0
		? `Known when it ends; estimated ${money(estimate)}`
		: `${money(cost)} (estimated ${money(estimate)})`
}
