import type { z } from "zod"
import type { filterSchema } from "../schemas"

export type Filter = z.output<typeof filterSchema>

export type Match = Omit<Filter, "locale"> & { locales?: string[] }
