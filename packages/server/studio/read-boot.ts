import { bootSchema } from "./schemas"
import type { Boot } from "./types"

export function readBoot(): Boot {
	return bootSchema.parse({ ...document.body.dataset })
}
