import { JOBS_PATH } from "./constants"

export function jobIdOf(path: string): string | undefined {
	const rest = path.startsWith(`${JOBS_PATH}/`) ? path.slice(JOBS_PATH.length + 1) : ""

	return rest === "" ? undefined : decodeURIComponent(rest)
}
