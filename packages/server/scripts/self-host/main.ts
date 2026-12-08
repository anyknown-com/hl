import { dirname, join } from "node:path"
import { createPrompt } from "./create-prompt.ts"
import { dryRun } from "./dry-run.ts"
import { exec } from "./exec.ts"
import { openBrowser } from "./open-browser.ts"
import { setUp } from "./set-up.ts"
import type { Deps } from "./types.ts"

const dir = dirname(dirname(import.meta.dirname))
const wrangler = join(dir, "node_modules/wrangler/bin/wrangler.js")
const prompt = createPrompt()

const deps: Deps = {
	dir,
	ask: prompt.ask,
	print: (line) => process.stdout.write(`${line}\n`),
	wrangler: (args, options) => exec(process.execPath, [wrangler, ...args], { cwd: dir, ...options }),
	build: async () => {
		await exec("pnpm", ["-w", "build"], { cwd: dir, live: true })
	},
	open: openBrowser,
	fetch,
}

const run = process.argv.includes("--dry-run") ? dryRun : setUp

await run(deps)
	.catch((error: Error) => {
		process.stderr.write(`${error.message}\n`)
		process.exitCode = 1
	})
	.finally(prompt.close)
