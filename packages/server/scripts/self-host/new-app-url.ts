import { GITHUB } from "./constants.ts"
import type { OwnerKind } from "./types.ts"

export function newAppUrl(owner: string, kind: OwnerKind | undefined, state: string): string {
	const settings = kind === "Organization" ? `organizations/${owner}/settings` : "settings"

	return `${GITHUB}/${settings}/apps/new?state=${state}`
}
