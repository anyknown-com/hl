import { defineConfig } from "tsdown"

export default defineConfig({
	entry: { index: "src/index.ts", react: "src/react/index.ts", cli: "src/cli.ts" },
	platform: "neutral",
	dts: true,
})
