import { LAST_LOCALES_KEY } from "./constants"
import { filterUrl } from "./filter-url"
import { readFilter } from "./read-filter"
import { readStored } from "./read-stored"
import { lastLocalesSchema } from "./schemas"
import type { Catalog, Filter } from "./types"

export function openFilter(catalog: Catalog): Filter {
	const filter = readFilter(location.search, catalog, readStored(LAST_LOCALES_KEY, lastLocalesSchema))

	if (filter.locales !== undefined) history.replaceState(null, "", filterUrl(filter))

	return filter
}
