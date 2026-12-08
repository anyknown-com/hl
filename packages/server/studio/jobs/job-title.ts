import type { Job } from "./types"

export function jobTitle({ origin }: Job): string {
	return origin === "save" ? "Save" : "Bulk run"
}
