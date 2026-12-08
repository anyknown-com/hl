import type { Computed, Listed, Recorded } from "./types"

export function toRecorded(
	{ sha, url, date, message, author, builtAt }: Listed,
	computed: Computed,
): Recorded {
	return { sha, url, date, message, author, builtAt, ...computed }
}
