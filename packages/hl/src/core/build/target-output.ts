import { accessorLeaves } from "../codegen/accessor-leaves"
import { generateSwift } from "../codegen/generate-swift"
import { generateTs } from "../codegen/generate-ts"
import { joinPath } from "../path/join-path"
import type { Files, Output, Project, Target } from "../types"
import { bundleOutput } from "./bundle-output"
import { mergeOutputs } from "./merge-outputs"
import { swiftOutput } from "./swift-output"
import { targetMessages } from "./target-messages"

export async function targetOutput(
	{ config, catalog }: Project,
	files: Files,
	target: Target,
	builtAt: string,
): Promise<Output> {
	const messagesOf = (locale: string) => targetMessages(catalog.messages.get(locale)!, target.include)

	const locales = new Map(
		[...config.locales].toSorted().map((locale) => [locale, messagesOf(locale)] as const),
	)

	const outputs = [await bundleOutput(target.out, builtAt, locales)]
	const leaves = accessorLeaves(messagesOf(config.source), catalog.meta)

	if (target.ts !== undefined) {
		const ts = joinPath(target.ts)

		outputs.push({ files: new Map([[ts, generateTs(leaves)]]), owned: [ts] })
	}

	if (target.swift !== undefined) {
		outputs.push(swiftOutput(files, joinPath(target.swift), generateSwift(leaves, config, target)))
	}

	return mergeOutputs(outputs)
}
