type Props = { missing: boolean; stale: boolean; problems: string[] }

export function StatusTags({ missing, stale, problems }: Props) {
	return (
		<>
			{missing && <span class="tag missing">Missing</span>}
			{stale && <span class="tag stale">Stale</span>}
			{problems.length > 0 && <span class="tag error">Check error</span>}
		</>
	)
}
