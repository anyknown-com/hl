import { recordKey } from "../history/record-key"
import type { Run } from "../history/run"
import type { Page } from "../history/types"

export async function recordedSince(run: Run, page: Page, since: number): Promise<boolean> {
	const oldest = page.commits.at(-1)!

	run.budget.spend()

	const record = await run.env.STUDIO_BUCKET.head(recordKey(run.env, page.paths.catalog, oldest.sha))

	return (record?.uploaded.getTime() ?? 0) >= since
}
