import type { Catalog } from "./types"

export async function loadCatalog(): Promise<Catalog | number> {
	const response = await fetch("/api/entries").catch(() => undefined)

	if (response === undefined) return 0

	return response.ok ? response.json() : response.status
}
