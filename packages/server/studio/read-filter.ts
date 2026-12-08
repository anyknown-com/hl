import { filterSchema } from "../src/schemas"
import type { Filter } from "./types"

export function readFilter(search: string, locales: string[]): Filter {
	const parsed = filterSchema.safeParse(Object.fromEntries(new URLSearchParams(search)))
	const filter = parsed.success ? parsed.data : {}

	return locales.includes(filter.locale ?? "") ? filter : { ...filter, locale: undefined }
}
