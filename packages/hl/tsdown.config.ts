import { defineConfig } from "tsdown"

export default defineConfig({
	entry: {
		index: "src/index.ts",
		react: "src/react/index.ts",
		core: "src/core/index.ts",
		claude: "src/claude/index.ts",
		cli: "src/cli/main.ts",
	},
	platform: "neutral",
	deps: { neverBundle: [/^node:/] },
	dts: true,
})
