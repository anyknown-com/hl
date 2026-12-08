import type { Published } from "./types"

export function PublishedMark({ published }: { published: Published | null | undefined }) {
	if (published === undefined) return null
	if (published === null) return <span class="published none">Not published yet</span>

	const { version, exact } = published

	return exact ? (
		<span class="published exact">Published as v{version}</span>
	) : (
		<span class="published later">Published after this, in v{version}</span>
	)
}
