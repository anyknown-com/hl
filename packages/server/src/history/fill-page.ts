import { newPage } from "./new-page"
import { pageKey } from "./page-key"
import { readObject } from "./read-object"
import { readRecords } from "./read-records"
import type { Run } from "./run"
import type { Page, PageInput } from "./types"

export async function fillPage(run: Run, input: PageInput): Promise<Page | undefined> {
	const key = await pageKey(run, input)
	const stored = await readObject<Page>(run, key)
	const page = stored ?? (await newPage(run, input))

	if (page === undefined) return undefined

	run.budget.spend()

	const records = await readRecords(run, page)
	const grown = stored === undefined || records.length > page.records.length

	if (page.commits.length > 0 && grown)
		await run.env.STUDIO_BUCKET.put(key, JSON.stringify({ ...page, records }))

	return { ...page, records }
}
