import { generateKeyPairSync } from "node:crypto"
import { copyFile, mkdir, mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { TEMPLATE } from "../constants.ts"
import type { Deps } from "../types.ts"
import { clickCreate } from "./click-create.ts"
import { fakeAsk } from "./fake-ask.ts"
import { fakeFetch } from "./fake-fetch.ts"
import { fakeWrangler } from "./fake-wrangler.ts"
import type { World } from "./types.ts"

const encodings = {
	privateKeyEncoding: { type: "pkcs1", format: "pem" },
	publicKeyEncoding: { type: "spki", format: "pem" },
} as const

export async function fakeWorld(): Promise<{ world: World; deps: Deps }> {
	const dir = await mkdtemp(join(tmpdir(), "hl-self-host-"))
	const { privateKey: pem } = generateKeyPairSync("rsa", { modulusLength: 2048, ...encodings })

	const world: World = {
		dir,
		pem,
		asked: [],
		printed: [],
		commands: [],
		opened: [],
		pages: [],
		builds: 0,
		conversions: 0,
		conversionDown: false,
		deployed: false,
		installed: false,
		secrets: new Map(),
	}

	await mkdir(join(dir, "deploy"))
	await copyFile(join(import.meta.dirname, "../../..", TEMPLATE), join(dir, TEMPLATE))

	const deps: Deps = {
		dir,
		ask: (question, fallback) => fakeAsk(world, question, fallback),
		print: (line) => world.printed.push(line),
		wrangler: (args, options) => fakeWrangler(world, args, options),
		build: async () => {
			world.builds += 1
		},
		open: (url) => {
			world.opened.push(url)

			if (url.startsWith("http://127.0.0.1")) void clickCreate(world, url)
		},
		fetch: (url, init) => fakeFetch(world, url, init),
	}

	return { world, deps }
}
