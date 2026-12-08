import { HISTORY_PATH } from "./constants"
import type { StudioView } from "./types"

export function viewOf(pathname: string): StudioView {
	return pathname === HISTORY_PATH ? "history" : "keys"
}
