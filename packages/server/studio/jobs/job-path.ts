import { JOBS_PATH } from "./constants"

export function jobPath(id: string): string {
	return `${JOBS_PATH}/${encodeURIComponent(id)}`
}
