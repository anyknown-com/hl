#!/usr/bin/env node
import { parseArgs } from "node:util"
import { z } from "zod"
import { build } from "./commands/build"
import { check } from "./commands/check"
import { translate } from "./commands/translate"
import { publish } from "./commands/publish"
import { rollback } from "./commands/rollback"
import { DEFAULT_CONFIG, USAGE } from "./constants"

const commands = new Map([
	["build", build],
	["check", check],
	["translate", translate],
	["publish", publish],
	["rollback", rollback],
])

try {
	const { positionals, values } = parseArgs({
		allowPositionals: true,
		options: {
			config: { type: "string", default: DEFAULT_CONFIG },
			"built-at": { type: "string" },
			locale: { type: "string", multiple: true },
			model: { type: "string" },
			"batch-threshold": { type: "string" },
			target: { type: "string" },
			to: { type: "string" },
			help: { type: "boolean", short: "h" },
		},
	})

	const command = commands.get(positionals[0] ?? "")

	if (values.help || positionals.length === 0) process.stdout.write(USAGE)
	else if (command === undefined) throw new Error(`unknown command "${positionals[0]}"\n\n${USAGE}`)
	else
		await command({
			config: values.config,
			builtAt: values["built-at"],
			locales: values.locale,
			model: values.model,
			batchThreshold: values["batch-threshold"],
			target: values.target,
			to: values.to,
		})
} catch (error) {
	process.stderr.write(
		`hl: ${error instanceof z.ZodError ? z.prettifyError(error) : (error as Error).message}\n`,
	)
	process.exitCode = 1
}
