import { LAST_LOCALES_KEY } from "./constants"
import { openFilter } from "./open-filter"
import { readFilter } from "./read-filter"
import { readStored } from "./read-stored"
import { lastLocalesSchema } from "./schemas"
import type { Catalog, Filter, StudioView } from "./types"

export function startFilter(view: StudioView, catalog: Catalog): Filter {
	if (view === "keys") return openFilter(catalog)

	return readFilter("", catalog, readStored(LAST_LOCALES_KEY, lastLocalesSchema))
}
