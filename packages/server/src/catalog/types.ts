import type { z } from "zod"
import type { filterSchema } from "../schemas"

export type Filter = z.output<typeof filterSchema>
