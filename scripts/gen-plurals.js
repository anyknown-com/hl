import { writeFileSync } from "node:fs"
import plurals from "cldr-core/supplemental/plurals.json" with { type: "json" }

const prefix = "pluralRule-count-"
const output = new URL("../swift/Sources/HL/Resources/plurals.json", import.meta.url)

const conditions = (rules) =>
	Object.fromEntries(
		Object.entries(rules)
			.map(([key, rule]) => [key.slice(prefix.length), rule.split("@")[0].trim()])
			.filter(([, condition]) => condition !== ""),
	)

const table = Object.fromEntries(
	Object.entries(plurals.supplemental["plurals-type-cardinal"]).map(([locale, rules]) => [
		locale,
		conditions(rules),
	]),
)

writeFileSync(output, `${JSON.stringify(table, null, "\t")}\n`)
