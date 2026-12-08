import { defineConfig } from "tsdown"

export default defineConfig({
	entry: ["src/index.ts", "src/react.tsx", "src/cli.ts"],
	platform: "neutral",
	dts: true,
})
