import { MessageText } from "./message-text"
import type { Role } from "./types"

type Props = {
	entryKey: string
	locale: string
	text: string | undefined
	role: Role
	stale: boolean
	problems: string[]
	onOpen: (key: string, locale?: string) => void
}

export function MessageCell({ entryKey, locale, text, role, stale, problems, onOpen }: Props) {
	return (
		<td class={role} onClick={() => onOpen(entryKey, locale)}>
			<div class="cell">
				{stale && <span class="dot" role="img" aria-label="Stale" title="Stale" />}
				{text === undefined || text === "" ? (
					<span class="slot" role="img" aria-label="Missing" title="Missing" />
				) : (
					<span class={problems.length > 0 ? "text error" : "text"} title={problems.join(" ") || undefined}>
						<MessageText text={text} />
					</span>
				)}
			</div>
		</td>
	)
}
