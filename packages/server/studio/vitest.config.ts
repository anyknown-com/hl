import { defineConfig } from "vitest/config"

export default defineConfig({
	root: import.meta.dirname,
	test: {
		environment: "happy-dom",
		environmentOptions: { happyDOM: { url: "https://hl.example/studio" } },
		include: ["**/*.test.tsx"],
	},
})
