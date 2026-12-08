import { rmSync } from "node:fs"
import { join } from "node:path"
import { accessorLeaves } from "../codegen/accessor-leaves"
import { generateSwift } from "../codegen/generate-swift"
import { generateTs } from "../codegen/generate-ts"
import type { Project, Target } from "../types"
import { targetMessages } from "./target-messages"
import { writeBundle } from "./write-bundle"
import { writeFile } from "./write-file"
import { writeSwift } from "./write-swift"

export function writeTarget({ config, catalog }: Project, target: Target, builtAt: string): void {
	const messagesOf = (locale: string) => targetMessages(catalog.messages.get(locale)!, target.include)

	rmSync(join(target.out, "v"), { recursive: true, force: true })
	rmSync(join(target.out, "bundled"), { recursive: true, force: true })

	const locales = [...config.locales]
		.toSorted()
		.map((locale) => [locale, writeBundle(target.out, locale, builtAt, messagesOf(locale))])

	const manifest = { builtAt, locales: Object.fromEntries(locales) }

	writeFile(join(target.out, "build.json"), `${JSON.stringify(manifest, null, "\t")}\n`)

	const leaves = accessorLeaves(messagesOf(config.source), catalog.meta)

	if (target.ts !== undefined) writeFile(target.ts, generateTs(leaves))

	if (target.swift !== undefined) writeSwift(target.swift, generateSwift(leaves, config, target))
}
