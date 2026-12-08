import { appToken } from "../github"
import type { Env } from "../types"
import { authorId } from "./author-id"
import { fetchListing } from "./fetch-listing"
import { listingKey } from "./listing-key"
import type { Listing, Page } from "./types"

export async function listCommits(env: Env, page: Page): Promise<Listing | undefined> {
	const key = await listingKey(env, page)
	const cached = await env.STUDIO_BUCKET.get(key)

	if (cached !== null) return cached.json<Listing>()

	const token = await appToken(env)
	const author = page.author === undefined ? undefined : await authorId(token, page.author)

	if (page.author !== undefined && author === undefined) return undefined

	const listing = await fetchListing(env, token, page, author)

	await env.STUDIO_BUCKET.put(key, JSON.stringify(listing))

	return listing
}
