import { HISTORY_PATH } from "./constants"
import { JOBS_PATH } from "./jobs"
import type { StudioView } from "./types"

export function viewOf(pathname: string): StudioView {
	if (pathname === HISTORY_PATH) return "history"

	return pathname === JOBS_PATH || pathname.startsWith(`${JOBS_PATH}/`) ? "jobs" : "keys"
}
