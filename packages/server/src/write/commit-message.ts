import { COMMIT_KEYS } from "../constants"
import type { Change } from "./types"

export function commitMessage(change: Change): string {
	const keys = change.kind === "set" ? Object.keys(change.messages) : change.keys
	const more = keys.length - COMMIT_KEYS
	const listed = keys.slice(0, COMMIT_KEYS).join(", ")

	return `hl: ${change.kind} ${more > 0 ? `${listed} and ${more} more` : listed}`
}
