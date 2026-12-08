import { readFileSync } from "node:fs"
import { join } from "node:path"
import { publishBuild } from "../../core/publish/publish-build"
import { buildSchema } from "../../core/schemas"
import { readJson } from "../project/read-json"
import { targetStore } from "../store/target-store"
import type { CliOptions } from "../types"

export async function publish(options: CliOptions): Promise<void> {
	const { out, store } = targetStore(options)
	const built = readJson(join(out, "build.json"), buildSchema)
	const read = async (keys: string[]) => keys.map((key) => readFileSync(join(out, key), "utf8"))
	const published = await publishBuild(store, built, read)

	if (published.status === "unchanged") {
		process.stdout.write(`Version ${published.version} is already this build. Nothing to publish.\n`)

		return
	}

	const { version, uploaded, total } = published

	process.stdout.write(`Published version ${version}. Uploaded ${uploaded} of ${total} bundles.\n`)
}
