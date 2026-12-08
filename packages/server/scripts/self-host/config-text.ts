import { CONFIG_HEADER } from "./constants.ts"
import type { WranglerConfig } from "./types.ts"

export function configText(config: WranglerConfig): string {
	return `${CONFIG_HEADER}\n${JSON.stringify(config, null, "\t")}\n`
}
