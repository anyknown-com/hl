import type { Head } from "../types"
import { newPage } from "./new-page"
import { pageKey } from "./page-key"
import { readObject } from "./read-object"
import { readRecords } from "./read-records"
import type { Run } from "./run"
import type { Page, PageInput } from "./types"

export async function fillPage(run: Run, input: PageInput, head?: Head): Promise<Page | undefined> {
	const key = await pageKey(run, input)
	const stored = await readObject<Page>(run, key)
	const page = stored ?? (await newPage(run, input, head))

	if (page === undefined) return undefined

	run.budget.spend()

	const records = await readRecords(run, page, stored !== undefined)

	if (stored === undefined || records.length > page.records.length)
		await run.env.STUDIO_BUCKET.put(key, JSON.stringify({ ...page, records }))

	return { ...page, records }
}
