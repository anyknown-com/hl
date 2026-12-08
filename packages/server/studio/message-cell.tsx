import { localeProblems } from "./locale-problems"
import { StatusTags } from "./status-tags"
import type { Entry, Role } from "./types"

type Props = {
	entry: Entry
	locale: string
	text: string | undefined
	role: Role
	locales: string[]
	onOpen: (key: string, locale?: string) => void
}

export function MessageCell({ entry, locale, text, role, locales, onOpen }: Props) {
	return (
		<td class={role} onClick={() => onOpen(entry.key, locale)}>
			<div class="cell clamp">
				<StatusTags
					missing={entry.missing.includes(locale)}
					stale={entry.stale.includes(locale)}
					problems={localeProblems(entry, locale, locales)}
				/>
				{text}
			</div>
		</td>
	)
}
