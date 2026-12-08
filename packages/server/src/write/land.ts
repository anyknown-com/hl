import { refreshCatalog } from "../catalog"
import { committed } from "./committed"
import { createCommit } from "./create-commit"
import type { Base, Built, Limited, Refused, Write, WriteResult } from "./types"
import { updateRef } from "./update-ref"

export async function land(
	write: Write,
	base: Base,
	built: Built | Refused | Limited,
): Promise<WriteResult | { status: "moved"; built: Built }> {
	if (built.status !== "built") return built
	if (built.entries.length === 0) return committed(write.env, base.commit, built.translated)

	write.onStep?.({ step: "committing" })

	const commit = await createCommit(write, base, built)

	if (!(await updateRef(write, commit))) return { status: "moved", built }

	await refreshCatalog(write.env).catch((error: unknown) => {
		// oxlint-disable-next-line no-console
		console.error("hl: catalog refresh failed", error)
	})

	return committed(write.env, commit, built.translated)
}
