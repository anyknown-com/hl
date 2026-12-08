import type { WranglerConfig } from "./types.ts"

export function fromTemplate(template: WranglerConfig, name: string): WranglerConfig {
	return {
		...template,
		$schema: "../node_modules/wrangler/config-schema.json",
		name,
		main: "../src/index.ts",
	}
}
