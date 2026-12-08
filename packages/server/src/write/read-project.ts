import { joinPath, LOCK_FILE } from "@anyknown/hl/core"
import { readBlobs } from "../catalog/read-blobs"
import type { Env } from "../types"
import { listFiles } from "./list-files"
import type { Base, Project } from "./types"

export async function readProject(env: Env, token: string, base: Base): Promise<Project> {
	const targets = Object.values(base.config.targets)
	const swiftDirs = targets.flatMap(({ swift }) => (swift === undefined ? [] : [joinPath(swift)]))
	const list = (dir: string, keep?: (name: string) => boolean) => listFiles(env, token, base, dir, keep)
	const lock = base.owned.get(LOCK_FILE)

	const [messages, swift, outputs] = await Promise.all([
		list(joinPath(base.config.catalog), (name) => name.endsWith(".json")),
		Promise.all(swiftDirs.map((dir) => list(dir, (name) => !name.includes("/") && name.endsWith(".swift")))),
		Promise.all(targets.map(({ out }) => list(joinPath(out)))),
	])

	const lockBlob = lock === undefined ? [] : [{ path: LOCK_FILE, sha: lock }]
	const blobs = [...messages, ...swift.flat(), ...lockBlob]
	const oids = blobs.map(({ sha }) => sha)
	const texts = await readBlobs(env, token, oids)

	return {
		files: new Map(blobs.map(({ path }, index) => [path, texts[index]])),
		outputs: outputs.flat().map(({ path }) => path),
	}
}
